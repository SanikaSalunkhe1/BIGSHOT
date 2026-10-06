import { generateUUID } from '../../utils/uuid.js';
import { apiClient } from './client.js';

/**
 * Claim a player seat using room code, participant code, and claim secret.
 * Automatically sets the HTTP-only auth cookie bs_session.
 */
export async function claimSeat({ roomCode, participantCode, claimSecret }) {
  const body = {
    roomCode: (roomCode || '').trim().toUpperCase(),
    participantCode: (participantCode || '').trim().toUpperCase()
  };
  if (claimSecret && typeof claimSecret === 'string' && claimSecret.trim()) {
    body.claimSecret = claimSecret.trim();
  }
  const result = await apiClient('/join/claim', {
    method: 'POST',
    body
  });

  if (result?.token) {
    localStorage.setItem('bs_player_token', result.token);
  }
  if (result?.player) {
    localStorage.setItem('bs_player_data', JSON.stringify(result.player));
  }

  return result;
}

/**
 * Get active session for the authenticated player.
 */
export async function fetchPlayerSession() {
  return apiClient('/player/session');
}

/**
 * Get live snapshot of a session.
 */
export async function fetchSessionSnapshot(sessionId) {
  return apiClient(`/sessions/${sessionId}/snapshot`);
}

/**
 * Toggle ready state in the lobby.
 */
export async function setPlayerReady(sessionId, ready) {
  return apiClient(`/sessions/${sessionId}/ready`, {
    method: 'POST',
    body: { ready }
  });
}

/**
 * Submit answer for the active round.
 */
export async function submitPlayerAnswer(sessionId, { roundAttemptId, optionId, commandId = generateUUID() }) {
  return apiClient(`/sessions/${sessionId}/answers`, {
    method: 'POST',
    body: {
      commandId,
      roundAttemptId,
      optionId
    }
  });
}

/**
 * Submit Big Shot guess targeting another player.
 */
export async function submitBigShotGuess(sessionId, { roundAttemptId, targetParticipantId, commandId = generateUUID() }) {
  return apiClient(`/sessions/${sessionId}/guesses`, {
    method: 'POST',
    body: {
      commandId,
      roundAttemptId,
      targetParticipantId
    }
  });
}
