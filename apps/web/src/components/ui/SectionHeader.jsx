export default function SectionHeader({ title, action, className = '' }) {
  return (
    <div className={`flex items-center justify-between mb-4 ${className}`}>
      <h2 className="text-xl font-semibold text-primary">{title}</h2>
      {action && <div>{action}</div>}
    </div>
  );
}
