import assert from "node:assert/strict";
import { test } from "node:test";
import { ledger, scenarios, targetGaps, type Choice } from "../lib/scenarios.ts";

const outcomes = {
  illustration: { opening: 2500, low: 4600, full: 6200, cost: 900, hours: 12, deposit: 2480, cashAtStart: 4080, total: 7850, totalCost: 1150, totalHours: 17, paid: 5165, due: 2685, cash: 6515, freeCash: 1350, freeHours: 16 },
  editing: { opening: 1800, low: 6500, full: 9200, cost: 2200, hours: 18, deposit: 3680, cashAtStart: 3280, total: 11600, totalCost: 2650, totalHours: 25, paid: 7640, due: 3960, cash: 6790, freeCash: -850, freeHours: 24 },
  photography: { opening: 3000, low: 8200, full: 10800, cost: 3800, hours: 15, deposit: 4320, cashAtStart: 3520, total: 13800, totalCost: 4700, totalHours: 21, paid: 9060, due: 4740, cash: 7360, freeCash: -1700, freeHours: 20 },
};

for (const scenario of scenarios) {
  const e = outcomes[scenario.id];
  test(`${scenario.id}: opening, quoted amount, deposit, scope, month-end cash and hours`, () => {
    assert.deepEqual(ledger(scenario, []), { agreed: 0, due: 0, paid: 0, cost: 0, hours: 0, cash: e.opening, hourly: null });
    assert.deepEqual(ledger(scenario, [1]), { agreed: e.full, due: e.full, paid: 0, cost: 0, hours: 0, cash: e.opening, hourly: null });
    assert.deepEqual(ledger(scenario, [1, 1]), { agreed: e.full, due: e.full - e.deposit, paid: e.deposit, cost: e.cost, hours: e.hours, cash: e.cashAtStart, hourly: (e.full - e.cost) / e.hours });
    assert.deepEqual(ledger(scenario, [1, 1, 1, 1]), { agreed: e.total, due: e.due, paid: e.paid, cost: e.totalCost, hours: e.totalHours, cash: e.cash, hourly: (e.total - e.totalCost) / e.totalHours });
    assert.deepEqual(ledger(scenario, [0, 0, 0, 0]), { agreed: e.low, due: e.low, paid: 0, cost: e.totalCost, hours: e.freeHours, cash: e.freeCash, hourly: (e.low - e.totalCost) / e.freeHours });
  });

  test(`${scenario.id}: every completed route conserves balances; split collection costs one hour`, () => {
    for (const quote of [0, 1] as const) for (const deposit of [0, 1] as const) for (const change of [0, 1] as const) {
      const path: Choice[] = [quote, deposit, change];
      const beforePayment = ledger(scenario, path);
      const delayed = ledger(scenario, [...path, 0]);
      const split = ledger(scenario, [...path, 1]);
      assert.deepEqual(delayed, beforePayment);
      assert.equal(split.hours, delayed.hours + 1);
      assert.equal(split.agreed, delayed.agreed);
      assert.equal(split.cost, delayed.cost);
      assert.equal(split.cash - delayed.cash, split.paid - delayed.paid);
      assert.equal(split.paid - delayed.paid, delayed.due - split.due);
      for (const result of [delayed, split]) {
        assert.equal(result.paid + result.due, result.agreed);
        assert.equal(result.cash + result.cost, e.opening + result.paid);
      }
    }
  });

  test(`${scenario.id}: the two practice targets admit multiple paths and reject all B`, () => {
    const choices = [0, 1] as const;
    const successful: string[] = [];
    for (const quote of choices) for (const deposit of choices) for (const change of choices) for (const payment of choices) {
      const path = [quote, deposit, change, payment] as const;
      const gaps = targetGaps(scenario.id, ledger(scenario, path));
      if (gaps.overBudget === 0 && gaps.cashShortfall === 0) successful.push(path.join(""));
    }
    assert.ok(successful.length >= 2);
    assert.ok(!successful.includes("1111"));
    assert.ok(targetGaps(scenario.id, ledger(scenario, [1, 1, 1, 1])).overBudget > 0);
  });
}

test("deposit changes liquidity without changing the agreed fee or working hours", () => {
  for (const scenario of scenarios) {
    const without = ledger(scenario, [1, 0]);
    const withDeposit = ledger(scenario, [1, 1]);
    assert.equal(without.agreed, withDeposit.agreed);
    assert.equal(without.hours, withDeposit.hours);
    assert.equal(without.hourly, withDeposit.hourly);
    assert.equal(withDeposit.cash - without.cash, withDeposit.paid);
    assert.equal(without.due - withDeposit.due, withDeposit.paid);
  }
});
