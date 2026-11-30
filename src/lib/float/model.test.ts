import assert from "node:assert/strict";
import test from "node:test";
import { overRoom, readModel, type Room } from "./model.ts";

const room: Room = { name: "Ada", free: 40, perTx: 25, remaining: 10, agent: "payables-1" };

test("a payment inside the remaining room is kept", () => {
  const read = readModel('{"say":"Review this.","action":{"type":"pay","payee":"DataRelay","amount":5}}', room);
  assert.equal(read?.action?.type, "pay");
  assert.equal(read?.say, "Review this.");
});

test("a payment over today's remaining room is refused", () => {
  const read = readModel('{"say":"Sending.","action":{"type":"pay","payee":"Acme Studio","amount":18}}', room);
  assert.equal(read?.action, undefined);
  assert.match(read?.say ?? "", /left in today's limit/);
});

test("Northwind is refused even when the amount fits", () => {
  const reason = overRoom({ type: "pay", payee: "0xB01770000000000000000000000000000000B017", amount: 5 }, room);
  assert.match(reason ?? "", /Northwind/);
});
