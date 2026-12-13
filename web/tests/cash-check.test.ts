import assert from "node:assert/strict";
import { test } from "node:test";
import { cashLimit, cashUnits, checkCash, dayLimit, defaultCashDraft, paymentDay } from "../lib/cash-check.ts";

const quote = { total: 4600, cost: 1150, currency: "TWD", deposit: "40" } as const;
const example = { ...defaultCashDraft, available: "2500", expense: "3000" };

test("late-payment example uses the quoted costs and deposit, or private overrides", () => {
  const result = checkCash(example, quote).result!;
  assert.equal(result.minimum, 1650);
  assert.equal(result.minimumPercent, 36);
  assert.equal(result.safeDay, null);
  assert.deepEqual(result.timeline.map(({ day, cash }) => [day, cash]), [[0, 2500], [0, 4340], [0, 3190], [14, 190], [21, 2950]]);
  assert.equal(checkCash({ ...example, deposit: "35" }, quote).result?.lowest.cash, -40);
  assert.equal(checkCash({ ...example, deposit: "36" }, quote).result?.lowest.cash, 6);
  assert.equal(checkCash({ ...example, amount: "4200" }, quote).result?.minimumPercent, 40);
  assert.equal(checkCash({ ...example, amount: "4200" }, quote).result?.lowest.cash, 30);
});

test("a same-day tail arrives before the extra expense, including on day zero", () => {
  for (const value of ["0", "14", "365"]) {
    const result = checkCash({ ...example, deposit: "0", balanceDay: value, expenseDay: value }, quote).result!;
    assert.equal(result.safeDay, Number(value));
    assert.equal(result.minimum, 0);
    assert.equal(result.minimumLate, 1650);
    assert.equal(result.noDepositNeedsEarlyBalance, true);
    assert.deepEqual(result.timeline.map(({ kind }) => kind), ["opening", "deposit", "cost", "balance", "expense"]);
    assert.equal(result.lowest.cash, 1350);
  }
  const late = checkCash({ ...example, deposit: "0" }, quote).result!;
  assert.equal(late.lowest.cash, -1650);
  assert.equal(late.safeDay, 14);
});

test("a day-zero balance cannot cover direct costs before it arrives", () => {
  const result = checkCash({ ...example, available: "0", deposit: "0", balanceDay: "0" }, quote).result!;
  assert.equal(result.noDepositStartGap, 1150);
  assert.equal(result.beforeBalance, -1150);
  assert.equal(result.safeDay, null);
  assert.equal(result.minimum, 1150);
  assert.equal(result.minimumPercent, 25);
  assert.equal(result.lowest.kind, "cost");
  assert.equal(result.endCash, 450);
});

test("zero and excessive costs distinguish no deadline from a permanent shortfall", () => {
  const zero = checkCash({ ...defaultCashDraft, amount: "0" }, { ...quote, cost: 0 }).result!;
  assert.equal(zero.endCash, 0);
  assert.equal(zero.minimumPercent, null);
  assert.equal(zero.safeDay, null);
  const short = checkCash({ ...example, amount: "1000", deposit: "100" }, quote).result!;
  assert.equal(short.endCash, -650);
  assert.equal(short.minimumLate, 1650);
  assert.equal(short.minimumLatePercent, null);
  assert.equal(short.safeDay, null);
  assert.equal(checkCash({ ...example, available: "4150", deposit: "0" }, quote).result?.safeDay, null);
});

test("USD calculations use exact cents and the same rounding as public quotes", () => {
  const usd = { total: 10.05, cost: 3.02, currency: "USD", deposit: "25" } as const;
  const draft = { ...defaultCashDraft, available: "0.01", expense: "0.01" };
  const result = checkCash(draft, usd).result!;
  assert.equal(result.minimumLate, 302);
  assert.equal(result.minimumLatePercent, 31);
  assert.equal(result.timeline[1].change, 251);
  assert.equal(result.lowest.cash, -51);
  const allPaid = checkCash({ ...draft, deposit: "100" }, usd).result!;
  assert.equal(allPaid.timeline.find(({ kind }) => kind === "balance")?.change, 0);
  assert.equal(allPaid.endCash, 703);
});

test("cash inputs reject empty required values, excess precision and out-of-range values", () => {
  for (const value of ["", " ", ".1", "1.001", "1e3", "-1", "1,000", "301000001", "301000000.01"]) {
    assert.equal(cashUnits(value, "TWD"), null, value);
    assert.equal(cashUnits(value, "USD"), null, value);
  }
  assert.equal(cashUnits("1.00", "TWD"), null);
  assert.equal(cashUnits("1.00", "USD"), 100);
  for (const value of ["", " ", "-1", "14.5", "1e2", String(dayLimit + 1)]) assert.equal(paymentDay(value), null);
  for (const field of ["available", "expense", "expenseDay", "balanceDay"] as const) {
    const invalid = checkCash({ ...example, [field]: "" }, quote);
    assert.equal(invalid.result, null);
    assert.equal(invalid.fields[field], null);
  }
  assert.equal(checkCash({ ...example, deposit: "100.01" }, quote).result, null);
  assert.equal(checkCash({ ...example, amount: "oops" }, quote).result, null);
  assert.equal(checkCash({ ...example, amount: " ", deposit: " " }, quote).result?.amount, quote.total);
});

test("maximum amounts and deposit percentages stay within safe integer precision", () => {
  const maximum = String(cashLimit);
  for (const currency of ["TWD", "USD"] as const) {
    const result = checkCash({ ...example, amount: maximum, available: maximum, expense: maximum, deposit: "99.99" }, {
      ...quote, currency, total: cashLimit, cost: 1_000_000,
    }).result!;
    const unit = currency === "TWD" ? 1 : 100;
    assert.equal(result.endCash, (cashLimit - 1_000_000) * unit);
    assert.equal(result.minimumLate, 1_000_000 * unit);
    assert.equal(result.minimumLatePercent, 1);
    assert.equal(result.timeline[1].change, 300_969_900 * unit);
    assert.ok(result.timeline.every(({ cash }) => Number.isSafeInteger(cash)));
  }
});
