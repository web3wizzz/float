import { DIRECTORY, resolvePayee } from "./directory.ts";
import { actionSchema, type AgentAction } from "./parse.ts";

export interface AskInput extends Room {
  text: string;
}

export type AskResult = { ok: true; say: string; action?: AgentAction } | { ok: false };

/** What the agent is still allowed to spend. The vault remains the authority. */
export interface Room {
  name: string;
  free: number;
  /** Null when no agent is active. An owner payment then uses only the free balance. */
  perTx: number | null;
  remaining: number | null;
  agent: string | null;
}

export function floatSystem(): string {
  return [
    "You are Float's agent. Float is a wallet on Aevum for a person and an agent.",
    "The person deposits tUSD8 and sets a limit. You prepare a payment or you answer. You never move money and you never hold the keys.",
    "Reply with one JSON object and no other text.",
    'Shape: {"say":"one or two short sentences","action":null}',
    'A payment action is {"type":"pay","payee":"DataRelay","amount":5}.',
    'A repeating payment is {"type":"schedule","payee":"DataRelay","amount":5,"everyMs":604800000,"maxRuns":12}.',
    'Other actions: {"type":"balance"}, {"type":"pause"}, {"type":"revoke"}, {"type":"x402","resource":"oracle"}.',
    "If they paste a wallet address, set payee to that address exactly. Otherwise name Acme Studio or DataRelay. Northwind is not allowed.",
    "everyMs is 86400000 for a day and 604800000 for a week.",
    "If the amount is above the free balance, the per-payment cap, or the remaining daily room, set action to null and say why in say.",
    "If they ask what Float is, how to connect a wallet, or how a limit works, answer in say and set action to null.",
  ].join(" ");
}

export function floatBrief(text: string, room: Room): string {
  const cap =
    room.agent && room.perTx != null && room.remaining != null
      ? `Agent ${room.agent}. Per payment ${room.perTx} tUSD8. Remaining today ${room.remaining} tUSD8.`
      : "No agent is active. A payment can use only the free balance.";
  return `Name: ${room.name}. Free: ${room.free} tUSD8. ${cap} They said: ${text}`;
}

function asAction(value: unknown): AgentAction | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as Record<string, unknown>;
  if (raw.type === "pay" || raw.type === "schedule") {
    if (typeof raw.amount === "number") raw.amount = Math.round(raw.amount);
    const named = typeof raw.payee === "string" ? resolvePayee(raw.payee) : null;
    if (named) raw.payee = named.address;
    if (raw.type === "schedule" && raw.maxRuns == null) raw.maxRuns = 12;
  }
  const parsed = actionSchema.safeParse(raw);
  return parsed.success ? parsed.data : undefined;
}

/** Reject a payment the remaining room cannot cover. Returns the reason, or null when it fits. */
export function overRoom(action: AgentAction, room: Room): string | null {
  if (action.type !== "pay" && action.type !== "schedule") return null;
  if (action.payee.toLowerCase() === DIRECTORY[2].address.toLowerCase()) return "Northwind is not on the allowlist.";
  const total = action.type === "schedule" ? action.amount * action.maxRuns : action.amount;
  if (total > room.free) return `That needs ${total} tUSD8 and only ${room.free} is free.`;
  if (room.perTx != null && action.amount > room.perTx) return `That is over the per-payment cap of ${room.perTx} tUSD8.`;
  if (room.remaining != null && action.amount > room.remaining) return `Only ${room.remaining} tUSD8 is left in today's limit.`;
  return null;
}

export function readModel(content: string, room: Room): { say: string; action?: AgentAction } | null {
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let body: { say?: unknown; action?: unknown };
  try {
    body = JSON.parse(content.slice(start, end + 1)) as { say?: unknown; action?: unknown };
  } catch {
    return null;
  }
  const say = typeof body.say === "string" && body.say.trim() ? body.say.trim() : "Tell me who to pay, or ask how Float works.";
  const action = asAction(body.action);
  if (!action) return { say };
  const blocked = overRoom(action, room);
  if (blocked) return { say: blocked };
  return { say, action };
}
