import { DIRECTORY } from "./directory.ts";
import {
  DAY_MS,
  buyX402,
  createSchedule,
  deposit,
  freshLedger,
  fundInvoice,
  pay,
  registerAgent,
  type Ledger,
  type Result,
} from "./ledger.ts";

/**
 * A sandbox scene for recordings. Built only through the ledger functions, so the
 * balances, caps, and reserves obey the same rules as a session someone drove by hand.
 * It is never a chain balance and is stored apart from the simulation ledger.
 */
export function demoLedger(now: number): Ledger {
  let ledger = freshLedger();
  for (const invoice of ledger.invoices) {
    if (invoice.due <= now) invoice.due = now + 21 * DAY_MS;
  }
  ledger = step(deposit(ledger, 4200, now), "deposit");
  ledger = step(
    registerAgent(
      ledger,
      {
        perTxLimit: 150,
        dailyLimit: 400,
        allow: [DIRECTORY[0].address, DIRECTORY[1].address],
        expiry: now + 30 * DAY_MS,
      },
      now,
    ),
    "approve",
  );
  ledger = step(fundInvoice(ledger, "INV-0142", now), "fund invoice");
  ledger = step(pay(ledger, { payee: DIRECTORY[0].address, amount: 150, memo: "November retainer" }, now), "retainer");
  ledger = step(buyX402(ledger, "oracle", now), "oracle");
  ledger = step(
    createSchedule(
      ledger,
      {
        payee: DIRECTORY[1].address,
        amount: 20,
        intervalMs: DAY_MS,
        maxRuns: 4,
        memo: "oracle retainer",
        byAgent: true,
      },
      now,
    ),
    "agent schedule",
  );
  ledger = step(
    createSchedule(
      ledger,
      {
        payee: DIRECTORY[0].address,
        amount: 50,
        intervalMs: 7 * DAY_MS,
        maxRuns: 4,
        memo: "studio retainer",
        byAgent: false,
      },
      now,
    ),
    "owner schedule",
  );
  return ledger;
}

function step(result: Result, name: string): Ledger {
  if (!result.ok) throw new Error(`Demo scene stopped at ${name}: ${result.message}`);
  return result.ledger;
}
