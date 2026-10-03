import { useEffect, useState } from 'react';

export default function PhaseTimer({ seconds }) {
  const [remainingSeconds, setRemainingSeconds] = useState(seconds);

  useEffect(() => {
    setRemainingSeconds(seconds);
    let remaining = seconds;

    if (remaining <= 0) return undefined;

    const interval = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      setRemainingSeconds(remaining);

      if (remaining === 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [seconds]);

  return (
    <div className="flex flex-col items-end">
      <div className="text-[12px] text-secondary">Time left</div>
      <div className="font-mono text-[28px] md:text-[32px] font-semibold text-primary leading-none">
        {remainingSeconds < 10 ? `00:0${remainingSeconds}` : `00:${remainingSeconds}`}
      </div>
    </div>
  );
}
