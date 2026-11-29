import type { Agent, Schedule } from "./ledger.ts";
import { spentInWindow } from "./ledger.ts";

/** Share of the daily limit at which the gauge warns, before the cap is hit. */
export const DAILY_CLOSE = 0.8;

export type DailyPressure = "open" | "close" | "full";

export interface DailyUsage {
  spent: number;
  /** Remaining runs of schedules this agent opened. Owner schedules are vault reserves, not daily-cap reserves. */
  reserved: number;
  remaining: number;
  limit: number;
  pressure: DailyPressure;
}

export function scheduleReserve(agent: Agent, schedules: readonly Schedule[]): number {
  const who = agent.address.toLowerCase();
  return schedules.reduce((sum, schedule) => {
    if (!schedule.active || !schedule.fromAgent) return sum;
    if (schedule.agent.toLowerCase() !== who) return sum;
    return sum + schedule.amount * Math.max(0, schedule.maxRuns - schedule.runs);
  }, 0);
}

export function dailyUsage(agent: Agent, schedules: readonly Schedule[], now: number): DailyUsage {
  const spent = spentInWindow(agent, now);
  const reserved = scheduleReserve(agent, schedules);
  const limit = agent.dailyLimit;
  const remaining = Math.max(0, limit - spent - reserved);
  const claimed = spent + reserved;
  const pressure: DailyPressure =
    limit <= 0 || claimed >= limit ? "full" : claimed / limit >= DAILY_CLOSE ? "close" : "open";
  return { spent, reserved, remaining, limit, pressure };
}
