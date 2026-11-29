import assert from "node:assert/strict";
import test from "node:test";
import { dailyUsage } from "./daily.ts";
import { demoLedger } from "./demo.ts";
import { freshLedger } from "./ledger.ts";

const BEFORE_DUE = Date.parse("2026-11-20T15:00:00Z");
const AFTER_DUE = Date.parse("2026-12-20T15:00:00Z");

test("demo scene is funded and close to the daily limit", () => {
  const ledger = demoLedger(BEFORE_DUE);
  assert.ok(ledger.balance > 0);
  assert.equal(ledger.agents.length, 1);
  assert.equal(ledger.agents[0].active, true);
  assert.equal(ledger.invoices[0].status, "funded");
  assert.equal(ledger.invoices[1].status, "open");
  assert.equal(ledger.schedules.length, 2);
  const usage = dailyUsage(ledger.agents[0], ledger.schedules, BEFORE_DUE);
  assert.equal(usage.spent, 295);
  assert.equal(usage.reserved, 80);
  assert.equal(usage.remaining, 25);
  assert.equal(usage.pressure, "close");
  assert.ok(ledger.reserved > usage.reserved);
});

test("demo scene still funds invoices after their original due dates", () => {
  const ledger = demoLedger(AFTER_DUE);
  assert.equal(ledger.invoices[0].status, "funded");
  assert.ok(ledger.invoices.every((invoice) => invoice.due > AFTER_DUE || invoice.status !== "open"));
  const untouched = freshLedger();
  assert.equal(untouched.balance, 0);
  assert.equal(untouched.invoices[0].status, "open");
});

test("daily gauge states follow spent plus agent schedule reserve", () => {
  const ledger = demoLedger(BEFORE_DUE);
  const agent = ledger.agents[0];
  const open = dailyUsage({ ...agent, buckets: [], dailyLimit: 400 }, [], BEFORE_DUE);
  assert.equal(open.pressure, "open");
  assert.equal(open.remaining, 400);
  const full = dailyUsage(agent, ledger.schedules, BEFORE_DUE);
  const over = dailyUsage({ ...agent, dailyLimit: 100 }, ledger.schedules, BEFORE_DUE);
  assert.equal(full.pressure, "close");
  assert.equal(over.pressure, "full");
  assert.equal(over.remaining, 0);
});
