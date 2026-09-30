export default function PageHeader({ title, description, className = '' }) {
  return (
    <div className={`mb-6 md:mb-8 ${className}`}>
      <h1 className="text-2xl md:text-3xl font-display font-bold text-primary">{title}</h1>
      {description && <p className="mt-2 text-secondary text-base">{description}</p>}
    </div>
  );
}
