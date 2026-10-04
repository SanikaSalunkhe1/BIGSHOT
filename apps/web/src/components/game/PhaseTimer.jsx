import { useEffect, useState } from 'react';
import { getEstimatedServerNow } from '../../lib/socket';

export default function PhaseTimer({ seconds, deadlineAt, paused = false, remainingDurationMs = null }) {
  const [remainingSeconds, setRemainingSeconds] = useState(() => {
    if (paused && remainingDurationMs !== null) {
      return Math.max(0, Math.ceil(remainingDurationMs / 1000));
    }
    if (deadlineAt) {
      const deadlineMs = typeof deadlineAt === 'string' ? new Date(deadlineAt).getTime() : deadlineAt;
      return Math.max(0, Math.ceil((deadlineMs - getEstimatedServerNow()) / 1000));
    }
    return seconds || 0;
  });

  useEffect(() => {
    if (paused) {
      if (remainingDurationMs !== null) {
        setRemainingSeconds(Math.max(0, Math.ceil(remainingDurationMs / 1000)));
      }
      return;
    }

    const updateTimer = () => {
      if (deadlineAt) {
        const deadlineMs = typeof deadlineAt === 'string' ? new Date(deadlineAt).getTime() : deadlineAt;
        const diffMs = deadlineMs - getEstimatedServerNow();
        setRemainingSeconds(Math.max(0, Math.ceil(diffMs / 1000)));
      } else if (seconds !== undefined) {
        setRemainingSeconds((prev) => Math.max(0, prev - 0.25));
      }
    };

    updateTimer();
    // 4 times per second (250ms) per REALTIME spec
    const interval = setInterval(updateTimer, 250);
    return () => clearInterval(interval);
  }, [seconds, deadlineAt, paused, remainingDurationMs]);

  const displaySeconds = Math.max(0, Math.floor(remainingSeconds));
  const isUrgent = displaySeconds <= 5 && displaySeconds > 0 && !paused;
  const isWarning = displaySeconds <= 10 && displaySeconds > 5 && !paused;

  return (
    <div className="flex flex-col items-end select-none">
      <div className="text-[11px] font-semibold text-secondary uppercase tracking-wider">
        {paused ? 'Timer Paused' : 'Time Left'}
      </div>
      <div
        className={`font-mono text-[28px] md:text-[34px] font-black leading-none transition-colors ${
          paused
            ? 'text-warning'
            : isUrgent
            ? 'text-danger animate-pulse scale-105'
            : isWarning
            ? 'text-warning'
            : 'text-primary'
        }`}
      >
        {displaySeconds < 10 ? `00:0${displaySeconds}` : `00:${displaySeconds}`}
      </div>
    </div>
  );
}
