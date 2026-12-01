import { AgentCard } from "./AgentCard";
import { ActivityFeed } from "./ActivityFeed";
import { ErrorBanner } from "./ErrorBanner";
import { useState } from "react";

// Demo data matching the screenshots, cleaned up
const DEMO_AGENT = {
  id: "1",
  name: "payables-1",
  address: "0x3315…BA29",
  perTxLimit: 150,
  dailyLimit: 400,
  spentToday: 0,
  allowlist: ["Acme Studio", "DataRelay"],
  paused: false,
  revoked: false,
};

const DEMO_EVENTS = [
  {
    id: "e1",
    type: "admin" as const,
    timestamp: Date.now() - 34 * 3600 * 1000,
    action: "Approved payables-1",
    success: true,
    agent: "payables-1",
  },
  {
    id: "e2",
    type: "admin" as const,
    timestamp: Date.now() - 120 * 1000,
    action: "Pause vault",
    success: false,
    reason: "Only the owner can pause",
    agent: "payables-1",
  },
  {
    id: "e3",
    type: "payment" as const,
    timestamp: Date.now() - 3600 * 1000,
    agent: "payables-1",
    payee: "Acme Studio",
    amount: 120,
    memo: "Invoice #1042",
    success: true,
  },
  {
    id: "e4",
    type: "payment" as const,
    timestamp: Date.now() - 1800 * 1000,
    agent: "payables-1",
    payee: "Unknown Vendor",
    amount: 200,
    memo: "Over limit attempt",
    success: false,
    reason: "Exceeds per-transaction limit (150)",
  },
];

export function Dashboard() {
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"agents" | "activity">("agents");

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-medium">
            <div className="size-6 rounded bg-blue-600 grid place-items-center text-xs">F</div>
            Float
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="w-56 border-r border-zinc-800 p-4">
          <nav className="space-y-1 text-sm">
            {["Chat", "Wallet", "Invoices", "Agents", "Activity"].map((item) => (
              <button
                key={item}
                onClick={() => {
                  if (item === "Agents") setTab("agents");
                  if (item === "Activity") setTab("activity");
                }}
                className={`w-full rounded-lg px-3 py-2 text-left ${
                  (item === "Agents" && tab === "agents") ||
                  (item === "Activity" && tab === "activity")
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:bg-zinc-900"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6">
          {error && (
            <div className="mb-4">
              <ErrorBanner error={error} onDismiss={() => setError(null)} />
            </div>
          )}

          {tab === "agents" && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h1 className="text-lg font-medium">Agents</h1>
                <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium">
                  Add agent
                </button>
              </div>
              <AgentCard
                agent={DEMO_AGENT}
                onPause={() => setError("Only the owner can pause")}
                onRevoke={() => setError(null)}
              />
              {/* Approve on Aevum / Buy oracle intentionally omitted until implemented */}
            </div>
          )}

          {tab === "activity" && (
            <div>
              <h1 className="mb-4 text-lg font-medium">Activity</h1>
              <ActivityFeed events={DEMO_EVENTS} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
