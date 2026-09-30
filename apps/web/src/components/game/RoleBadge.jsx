export default function RoleBadge({ role }) {
  if (role === 'Big Shot') {
    return (
      <span className="min-h-[24px] px-2 py-1 rounded-[6px] bg-accent/20 text-accent text-xs font-bold uppercase tracking-wider">
        {role}
      </span>
    );
  }
  return (
    <span className="min-h-[24px] px-2 py-1 rounded-[6px] bg-raised text-muted text-xs font-semibold uppercase tracking-wider">
      {role}
    </span>
  );
}
