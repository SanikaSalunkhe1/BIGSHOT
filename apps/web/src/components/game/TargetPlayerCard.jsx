export default function TargetPlayerCard({ name, code, lives, selected, onSelect }) {
  return (
    <label 
      className={`min-h-[112px] p-4 rounded-[12px] border cursor-pointer flex flex-col justify-between transition-colors has-[:focus-visible]:outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-focus has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-canvas
        ${selected ? 'bg-selected border-accent' : 'bg-raised border-border-control hover:bg-hover'}
      `}
    >
      <input type="radio" className="sr-only" checked={selected} onChange={onSelect} />
      <div>
        <div className="text-[16px] font-semibold text-primary">{name}</div>
        <div className="text-[12px] font-mono text-muted">{code}</div>
      </div>
      <div className="flex items-center gap-1 text-[14px] text-secondary">
        <span>♥</span> {lives} lives
      </div>
    </label>
  );
}
