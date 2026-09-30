export default function LoadingState({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 gap-4 min-h-[200px]">
      <div className="w-8 h-8 border-4 border-raised border-t-accent rounded-full animate-spin"></div>
      <div className="text-secondary font-medium">{text}</div>
    </div>
  );
}
