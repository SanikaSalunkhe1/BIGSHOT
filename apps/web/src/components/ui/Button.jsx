export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = "inline-flex items-center justify-center font-semibold rounded-[10px] transition-all duration-140 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-accent text-on-accent border border-transparent hover:bg-accent-hover hover:-translate-y-[1px] hover:shadow-[0_4px_16px_rgba(141,223,122,0.1)] active:bg-accent-pressed active:translate-y-0 active:shadow-none min-h-[48px] px-[20px] gap-2",
    secondary: "bg-raised text-primary border border-border-control hover:bg-hover hover:border-accent min-h-[48px] px-[20px]",
    ghost: "bg-transparent text-secondary hover:bg-hover hover:text-primary min-h-[48px] px-[20px]",
    destructive: "bg-danger/10 text-danger border border-danger hover:bg-danger/20 active:bg-danger/30 min-h-[48px] px-[20px]",
  };
  
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
