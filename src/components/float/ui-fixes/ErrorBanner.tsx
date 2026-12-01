interface ErrorBannerProps {
  error: string | null;
  onDismiss?: () => void;
}

const FRIENDLY: Record<string, string> = {
  ContractReverted: "Transaction failed. Check limits, ownership, or allowlist.",
  "execution reverted": "Transaction reverted on-chain. Limits or permissions blocked it.",
};

export function ErrorBanner({ error, onDismiss }: ErrorBannerProps) {
  if (!error) return null;

  const friendly = FRIENDLY[error] || error;

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">
      <span>{friendly}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-red-400 hover:text-red-300"
          aria-label="Dismiss"
        >
          ×
        </button>
      )}
    </div>
  );
}
