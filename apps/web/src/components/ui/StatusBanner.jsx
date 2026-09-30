export default function StatusBanner({ children, variant = 'info', className = '' }) {
  const variants = {
    info: 'bg-info/10 text-info',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-danger/10 text-danger',
  };
  return (
    <div className={`p-[12px_16px] rounded-[10px] text-[14px] leading-relaxed ${variants[variant]} ${className}`}>
      {children}
    </div>
  );
}
