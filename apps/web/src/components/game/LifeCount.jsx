export default function LifeCount({ count }) {
  return (
    <div className="flex items-center gap-2 text-primary font-medium">
      <span className="text-accent">♥</span> {count} lives
    </div>
  );
}
