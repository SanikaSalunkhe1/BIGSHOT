export default function Field({ label, helper, error, ...props }) {
  return (
    <div className="flex flex-col gap-[6px]">
      {label && <label className="text-[14px] font-semibold text-primary">{label}</label>}
      <input 
        className="min-h-[48px] px-[14px] py-[12px] bg-raised border border-border-control rounded-[10px] text-[16px] text-primary placeholder-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:border-accent hover:border-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed aria-[invalid=true]:border-danger"
        {...props}
      />
      {helper && !error && <span className="text-[14px] text-secondary">{helper}</span>}
      {error && <span className="text-[14px] text-danger">{error}</span>}
    </div>
  );
}
