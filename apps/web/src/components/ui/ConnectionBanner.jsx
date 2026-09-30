export default function ConnectionBanner({ status = 'connected' }) {
  const isConnected = status === 'connected';
  if (isConnected) return null; // Typically hidden if connected in standard view, but let's just make it a banner that shows offline states

  return (
    <div className="bg-danger/10 text-danger p-2 text-center text-sm font-semibold flex items-center justify-center gap-2">
      <span className="w-2 h-2 rounded-full bg-danger animate-pulse"></span>
      Disconnected - Reconnecting...
    </div>
  );
}
