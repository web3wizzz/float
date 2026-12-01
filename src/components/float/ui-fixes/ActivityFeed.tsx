interface PaymentEvent {
  id: string;
  type: "payment" | "admin";
  timestamp: number;
  agent?: string;
  payee?: string;
  amount?: number;
  memo?: string;
  success: boolean;
  reason?: string;
  action?: string;
}

interface ActivityFeedProps {
  events: PaymentEvent[];
}

export function ActivityFeed({ events }: ActivityFeedProps) {
  const [filter, setFilter] = useState<"payments" | "admin" | "all">("payments");

  const filtered = events.filter((e) => {
    if (filter === "payments") return e.type === "payment";
    if (filter === "admin") return e.type === "admin";
    return true;
  });

  return (
    <div>
      <div className="mb-4 flex gap-2">
        {(["payments", "admin", "all"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-xs capitalize ${
              filter === f
                ? "bg-zinc-100 text-zinc-900"
                : "text-zinc-400 hover:bg-zinc-800"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 p-8 text-center text-sm text-zinc-500">
          No {filter === "payments" ? "payments" : filter} yet.
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((ev) => (
            <div
              key={ev.id}
              className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
            >
              <div
                className={`mt-0.5 size-8 shrink-0 rounded-full grid place-items-center text-xs font-medium ${
                  ev.success
                    ? "bg-emerald-950 text-emerald-400"
                    : "bg-red-950 text-red-400"
                }`}
              >
                {ev.type === "payment" ? "P" : "A"}
              </div>
              <div className="min-w-0 flex-1">
                {ev.type === "payment" ? (
                  <>
                    <div className="text-sm text-zinc-100">
                      {ev.success ? "Paid" : "Payment failed"}{" "}
                      <span className="font-mono text-zinc-400">
                        {ev.amount?.toLocaleString()}
                      </span>{" "}
                      to {ev.payee}
                    </div>
                    {ev.memo && (
                      <div className="mt-0.5 text-xs text-zinc-500 truncate">
                        {ev.memo}
                      </div>
                    )}
                    {!ev.success && ev.reason && (
                      <div className="mt-1 text-xs text-red-400">
                        {ev.reason}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-sm text-zinc-100">
                    {ev.action}
                    {!ev.success && ev.reason && (
                      <span className="ml-2 text-xs text-red-400">
                        · {ev.reason}
                      </span>
                    )}
                  </div>
                )}
                <div className="mt-1 text-xs text-zinc-500">
                  {new Date(ev.timestamp).toLocaleString()}
                  {ev.agent && ` · ${ev.agent}`}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
