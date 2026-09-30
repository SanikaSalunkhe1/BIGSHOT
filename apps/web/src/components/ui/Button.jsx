export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = "inline-flex items-center justify-center font-semibold rounded-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-accent text-on-accent border border-transparent hover:bg-accent-hover active:bg-accent-pressed min-h-[48px] px-[20px] gap-2",
    secondary: "bg-raised text-primary border border-border-control hover:bg-hover hover:border-accent min-h-[48px] px-[20px]",
    ghost: "bg-transparent text-secondary hover:bg-hover hover:text-primary min-h-[48px] px-[20px]",
    destructive: "bg-danger/10 text-danger border border-danger hover:bg-danger/20 active:bg-danger/30 min-h-[48px] px-[20px]",
  };
  return <button className={`${base} ${variants[variant]} ${className}`} {...props}>{children}</button>;
}
