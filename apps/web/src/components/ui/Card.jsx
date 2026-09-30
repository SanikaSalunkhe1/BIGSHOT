export default function Card({ children, className = '' }) {
  return (
    <div className={`bg-panel rounded-[16px] border border-border-subtle p-4 md:p-6 ${className}`}>
      {children}
    </div>
  );
}
