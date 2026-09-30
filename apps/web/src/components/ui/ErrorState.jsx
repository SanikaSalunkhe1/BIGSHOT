import Card from './Card';
import Button from './Button';

export default function ErrorState({ title = 'Error', message, onRetry }) {
  return (
    <Card className="flex flex-col items-center justify-center text-center py-10 border-danger/30 bg-danger/5">
      <div className="text-danger mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
      </div>
      <h3 className="text-lg font-bold text-danger mb-2">{title}</h3>
      <p className="text-secondary mb-6 max-w-sm">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>Try again</Button>
      )}
    </Card>
  );
}
