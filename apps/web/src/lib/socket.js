import { io } from 'socket.io-client';
import { useEffect, useState, useRef, useCallback } from 'react';

let socketInstance = null;
let serverOffset = 0; // Estimated (Server Time - Client Time) in ms
let clockSynced = false;

/**
 * Gets or initializes the singleton Socket.IO client instance.
 */
export function getSocket() {
  if (!socketInstance) {
    const socketUrl = import.meta.env.VITE_API_URL || undefined;
    socketInstance = io(socketUrl, {
      path: '/socket.io',
      withCredentials: true,
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 5000,
      randomizationFactor: 0.5,
      transports: ['websocket', 'polling'],
      auth: (cb) => {
        const isAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
        const token = isAdmin
          ? (localStorage.getItem('bs_admin_token') || localStorage.getItem('bs_player_token'))
          : (localStorage.getItem('bs_player_token') || localStorage.getItem('bs_admin_token'));
        cb({ token: token || undefined });
      }
    });

    socketInstance.on('connect', () => {
      syncClock();
    });
  }

  return socketInstance;
}

/**
 * Synchronizes client time with the server time using clock.ping.
 */
export async function syncClock(samples = 3) {
  const socket = getSocket();
  if (!socket.connected) return;

  const offsets = [];

  for (let i = 0; i < samples; i++) {
    const clientSentAt = Date.now();
    try {
      const response = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Clock sync timeout')), 3000);
        socket.emit('clock.ping', { clientSentAt }, (res) => {
          clearTimeout(timer);
          resolve(res);
        });
      });

      const clientReceivedAt = Date.now();
      const rtt = clientReceivedAt - clientSentAt;
      const calculatedOffset = response.serverNow - (clientSentAt + rtt / 2);
      offsets.push({ offset: calculatedOffset, rtt });
    } catch {
      // Ignore individual sample timeout
    }
  }

  if (offsets.length > 0) {
    // Prefer the sample with the lowest round-trip time
    offsets.sort((a, b) => a.rtt - b.rtt);
    serverOffset = offsets[0].offset;
    clockSynced = true;
  }
}

/**
 * Returns current estimated server timestamp in milliseconds.
 */
export function getEstimatedServerNow() {
  return Date.now() + serverOffset;
}

/**
 * Subscribes to a live game session.
 * @param {string} sessionId
 * @param {Function} onSnapshot Callback receiving session.snapshot payload
 * @param {Function} onStatus Callback receiving connection status { connected, synchronizing, error }
 * @returns {Function} unsubscribe cleanup function
 */
export function subscribeSession(sessionId, onSnapshot, onStatus) {
  if (!sessionId) return () => {};

  const socket = getSocket();
  let isSubscribed = false;

  const handleSnapshot = (event) => {
    if (!event || (event.sessionId && String(event.sessionId) !== String(sessionId))) {
      return;
    }

    if (event.serverNow) {
      // Update offset dynamically if serverNow is attached
      const clientReceivedAt = Date.now();
      const impliedOffset = event.serverNow - clientReceivedAt;
      if (!clockSynced || Math.abs(impliedOffset - serverOffset) > 2000) {
        serverOffset = impliedOffset;
      }
    }

    const payload = event.payload || event;
    if (onSnapshot) {
      onSnapshot(payload, event.stateVersion);
    }
    if (onStatus) {
      onStatus({ connected: socket.connected, synchronizing: false });
    }
  };

  const doSubscribe = () => {
    if (onStatus) onStatus({ connected: socket.connected, synchronizing: true });
    
    socket.emit('session.subscribe', { sessionId }, (res) => {
      if (res?.error) {
        if (onStatus) onStatus({ connected: socket.connected, synchronizing: false, error: res.error });
      } else {
        isSubscribed = true;
        if (onStatus) onStatus({ connected: socket.connected, synchronizing: false });
        // Trigger resync immediately after successful subscribe
        socket.emit('session.resync', { sessionId }, (resyncRes) => {
          if (resyncRes?.snapshot) {
            handleSnapshot({ sessionId, payload: resyncRes.snapshot });
          }
        });
      }
    });
  };

  const handleConnect = () => {
    syncClock();
    doSubscribe();
  };

  const handleDisconnect = () => {
    if (onStatus) onStatus({ connected: false, synchronizing: false });
  };

  socket.on('session.snapshot', handleSnapshot);
  socket.on('connect', handleConnect);
  socket.on('disconnect', handleDisconnect);

  if (socket.connected) {
    doSubscribe();
  } else {
    socket.connect();
  }

  return () => {
    socket.off('session.snapshot', handleSnapshot);
    socket.off('connect', handleConnect);
    socket.off('disconnect', handleDisconnect);
  };
}

/**
 * Subscribes to a public event room for leaderboard updates.
 * @param {string} eventId
 * @param {Function} onLeaderboardUpdated Callback when leaderboard is updated
 * @returns {Function} unsubscribe cleanup function
 */
export function subscribeEvent(eventId, onLeaderboardUpdated) {
  if (!eventId) return () => {};

  const socket = getSocket();

  const handleUpdated = (data) => {
    if (onLeaderboardUpdated) {
      onLeaderboardUpdated(data);
    }
  };

  const doSubscribe = () => {
    socket.emit('event.subscribe', { eventId });
  };

  socket.on('leaderboard.updated', handleUpdated);
  socket.on('connect', doSubscribe);

  if (socket.connected) {
    doSubscribe();
  } else {
    socket.connect();
  }

  return () => {
    socket.off('leaderboard.updated', handleUpdated);
    socket.off('connect', doSubscribe);
  };
}

/**
 * React hook for consuming real-time session updates with fallback reconciliation.
 */
export function useSessionSocket(sessionId, onFallbackFetch) {
  const [snapshot, setSnapshot] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState({ connected: false, synchronizing: true, error: null });
  const lastVersionRef = useRef(0);

  const handleSnapshot = useCallback((newPayload, stateVersion) => {
    if (stateVersion !== undefined && stateVersion !== null) {
      if (stateVersion < lastVersionRef.current) {
        return; // Ignore older out-of-order snapshot
      }
      lastVersionRef.current = stateVersion;
    }
    setSnapshot(newPayload);
  }, []);

  useEffect(() => {
    if (!sessionId) return;

    const unsubscribe = subscribeSession(
      sessionId,
      handleSnapshot,
      (status) => setConnectionStatus((prev) => ({ ...prev, ...status }))
    );

    // Fallback periodic refresh (every 10s as mandated by REALTIME spec)
    const fallbackTimer = setInterval(async () => {
      if (onFallbackFetch) {
        try {
          const freshData = await onFallbackFetch();
          if (freshData) {
            handleSnapshot(freshData.session || freshData, freshData.session?.stateVersion || freshData.stateVersion);
          }
        } catch {
          // Ignore periodic background fetch error
        }
      }
    }, 10000);

    return () => {
      unsubscribe();
      clearInterval(fallbackTimer);
    };
  }, [sessionId, handleSnapshot, onFallbackFetch]);

  return { snapshot, setSnapshot, connectionStatus, getEstimatedServerNow };
}
