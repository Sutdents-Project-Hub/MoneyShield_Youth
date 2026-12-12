import assert from "node:assert/strict";
import { test } from "node:test";
import { arrivalOptions, budgetLimit, negotiatePayment, nextMonthBudget, parseBudgetAmount } from "../lib/budget.ts";
import { ledger, scenarios } from "../lib/scenarios.ts";

for (const scenario of scenarios) {
  test(`${scenario.id}: all 16 paths carry signed cash and conserve the unpaid balance`, () => {
    const choices = [0, 1] as const;
    for (const quote of choices) for (const deposit of choices) for (const scope of choices) for (const payment of choices) {
      const current = ledger(scenario, [quote, deposit, scope, payment]);
      const expense = 3_000;
      const goal = 1_000;
      const [early, late, unpaid] = arrivalOptions.map((arrival) => nextMonthBudget(current, arrival, expense, goal));
      const opening = scenario.opening + current.paid - current.cost;
      assert.equal(early.afterExpense, opening + current.due - expense);
      assert.equal(late.afterExpense, opening - expense);
      assert.equal(unpaid.afterExpense, late.afterExpense);
      assert.equal(early.afterExpense - late.afterExpense, current.due);
      assert.equal(early.monthEnd, late.monthEnd);
      assert.equal(late.monthEnd - unpaid.monthEnd, current.due);
      assert.equal(unpaid.received, 0);
      for (const result of [early, late, unpaid]) {
        assert.equal(result.received + result.outstanding + current.paid, current.agreed);
        assert.equal(result.monthEnd, opening + result.received - expense);
        assert.equal(result.canSave + result.savingsGap, goal);
      }
      const discounted = negotiatePayment(current, "early", expense, goal);
      const fullPrice = negotiatePayment(current, "late", expense, goal);
      assert.deepEqual(fullPrice, { ...late, waived: 0 });
      assert.equal(discounted.received, Math.floor((95 * current.due + 50) / 100));
      assert.equal(discounted.received + discounted.waived + current.paid, current.agreed);
      assert.equal(discounted.outstanding, 0);
      assert.equal(discounted.afterExpense, opening + discounted.received - expense);
      assert.equal(discounted.monthEnd, discounted.afterExpense);
      assert.equal(discounted.afterExpense - fullPrice.afterExpense, discounted.received);
      assert.equal(fullPrice.monthEnd - discounted.monthEnd, discounted.waived);
      assert.equal(discounted.canSave, Math.max(0, Math.min(goal, discounted.monthEnd)));
      assert.equal(discounted.savingsGap, goal - discounted.canSave);
    }
  });
}

test("late payment can leave an interim shortfall even when month-end savings match", () => {
  const opening = { cash: -850, due: 6500 };
  assert.deepEqual(nextMonthBudget(opening, "day21", 3000, 3000), {
    received: 6500, outstanding: 0, afterExpense: -3850, monthEnd: 2650, canSave: 2650, savingsGap: 350,
  });
  assert.deepEqual(nextMonthBudget(opening, "unpaid", 3000, 3000), {
    received: 0, outstanding: 6500, afterExpense: -3850, monthEnd: -3850, canSave: 0, savingsGap: 3000,
  });
  assert.deepEqual(nextMonthBudget(opening, "day7", 3000, 3000), {
    received: 6500, outstanding: 0, afterExpense: 2650, monthEnd: 2650, canSave: 2650, savingsGap: 350,
  });
});

test("discount rounds the receipt at a half dollar and waives only the residual", () => {
  for (const [due, received, waived] of [[9, 9, 0], [10, 10, 0], [11, 10, 1], [30, 29, 1]]) {
    const ledger = { cash: -12, due };
    assert.deepEqual(negotiatePayment(ledger, "early", 1, 3), {
      received, waived, outstanding: 0, afterExpense: received - 13, monthEnd: received - 13,
      canSave: due === 30 ? 3 : 0, savingsGap: due === 30 ? 0 : 3,
    });
    assert.deepEqual(ledger, { cash: -12, due });
  }
});

test("zero expense, goal, cash and receipts work; savings stay capped at the goal", () => {
  assert.deepEqual(nextMonthBudget({ cash: 0, due: 0 }, "day7", 0, 0), {
    received: 0, outstanding: 0, afterExpense: 0, monthEnd: 0, canSave: 0, savingsGap: 0,
  });
  assert.deepEqual(nextMonthBudget({ cash: 100, due: 0 }, "day21", 100, 50), {
    received: 0, outstanding: 0, afterExpense: 0, monthEnd: 0, canSave: 0, savingsGap: 50,
  });
  assert.deepEqual(nextMonthBudget({ cash: 100, due: 0 }, "unpaid", 0, 50), {
    received: 0, outstanding: 0, afterExpense: 100, monthEnd: 100, canSave: 50, savingsGap: 0,
  });
  assert.equal(nextMonthBudget({ cash: 100, due: 0 }, "unpaid", 0, 0).canSave, 0);
  assert.equal(nextMonthBudget({ cash: -1700, due: 8200 }, "day7", budgetLimit, budgetLimit).monthEnd, -93_500);
});

test("only whole TWD amounts from zero through the input limit are accepted", () => {
  for (const [raw, amount] of [["0", 0], ["0005", 5], ["99999", 99_999], ["100000", budgetLimit]] as const) {
    assert.equal(parseBudgetAmount(raw), amount);
  }
  for (const raw of ["", " ", " 1", "1 ", "1\n", "-1", "-0", "+2", "1.0", ".5", "1e2", "100,000", "１０００", "100001", "9".repeat(400)]) {
    assert.equal(parseBudgetAmount(raw), null, JSON.stringify(raw));
  }
});
