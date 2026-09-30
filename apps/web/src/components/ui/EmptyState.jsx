import Card from './Card';

export default function EmptyState({ title, description, action }) {
  return (
    <Card className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center text-secondary mb-4 text-2xl">
        ∅
      </div>
      <h3 className="text-lg font-semibold text-primary mb-2">{title}</h3>
      <p className="text-secondary mb-6 max-w-[280px] mx-auto">{description}</p>
      {action && <div>{action}</div>}
    </Card>
  );
}
