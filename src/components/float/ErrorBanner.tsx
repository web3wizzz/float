import { friendlyError } from "@/lib/float/friendly-error";

interface ErrorBannerProps {
  error: string | null;
  onDismiss?: () => void;
}

export function ErrorBanner({ error, onDismiss }: ErrorBannerProps) {
  if (!error) return null;
  const friendly = friendlyError(error) ?? error;
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line bg-surface px-4 py-2 text-sm text-ink">
      <span>{friendly}</span>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="text-muted hover:text-ink" aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}
