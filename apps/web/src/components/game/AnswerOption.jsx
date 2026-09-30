export default function AnswerOption({ letter, text, selected, onSelect, disabled }) {
  return (
    <label 
      className={`relative min-h-[64px] flex items-center gap-3 p-4 rounded-[12px] border cursor-pointer transition-colors has-[:focus-visible]:outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-focus has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-canvas
        ${selected ? 'bg-selected border-accent' : 'bg-raised border-border-control hover:bg-hover hover:border-secondary'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input 
        type="radio" 
        className="sr-only" 
        checked={selected} 
        onChange={onSelect}
        disabled={disabled} 
      />
      <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold border ${selected ? 'bg-accent text-on-accent border-accent' : 'bg-transparent text-secondary border-border-control'}`}>
        {letter}
      </div>
      <div className="flex-1 text-[16px] leading-[1.5] text-primary">{text}</div>
    </label>
  );
}
