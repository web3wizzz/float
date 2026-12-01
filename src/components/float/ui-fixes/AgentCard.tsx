import { useState } from "react";

interface AgentPolicy {
  id: string;
  name: string;
  address: string;
  perTxLimit: number;
  dailyLimit: number;
  spentToday: number;
  allowlist: string[];
  paused: boolean;
  revoked: boolean;
}

interface AgentCardProps {
  agent: AgentPolicy;
  onPause: (id: string) => void;
  onRevoke: (id: string) => void;
}

export function AgentCard({ agent, onPause, onRevoke }: AgentCardProps) {
  const remaining = Math.max(0, agent.dailyLimit - agent.spentToday);
  const pct = agent.dailyLimit > 0 ? (remaining / agent.dailyLimit) * 100 : 0;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-zinc-100">{agent.name}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              agent.revoked ? "bg-red-950 text-red-400" :
              agent.paused ? "bg-amber-950 text-amber-400" :
              "bg-emerald-950 text-emerald-400"
            }`}>
              {agent.revoked ? "revoked" : agent.paused ? "paused" : "active"}
            </span>
          </div>
          <div className="mt-1 font-mono text-xs text-zinc-500">{agent.address}</div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-zinc-400">{remaining.toLocaleString()} left today</span>
          <span className="text-zinc-500">of {agent.dailyLimit.toLocaleString()}</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 text-xs text-zinc-500">
          {agent.perTxLimit.toLocaleString()} per payment · allowlist{" "}
          {agent.allowlist.length === 0 ? "none" : agent.allowlist.join(", ")}
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <button
          onClick={() => onPause(agent.id)}
          disabled={agent.revoked}
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
        >
          {agent.paused ? "Unpause" : "Pause"}
        </button>
        <button
          onClick={() => onRevoke(agent.id)}
          disabled={agent.revoked}
          className="rounded-lg border border-red-900/60 px-4 py-2 text-sm text-red-400 hover:bg-red-950/40 disabled:opacity-40"
        >
          Revoke
        </button>
      </div>
    </div>
  );
}
