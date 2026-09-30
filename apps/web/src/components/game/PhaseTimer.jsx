export default function PhaseTimer({ seconds }) {
  return (
    <div className="flex flex-col items-end">
      <div className="text-[12px] text-secondary">Time left</div>
      <div className="font-mono text-[28px] md:text-[32px] font-semibold text-primary leading-none">
        {seconds < 10 ? `00:0${seconds}` : `00:${seconds}`}
      </div>
    </div>
  );
}
