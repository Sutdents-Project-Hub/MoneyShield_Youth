import type { Metrics } from "./scenarios";

export const arrivalOptions = ["day7", "day21", "unpaid"] as const;
export type Arrival = (typeof arrivalOptions)[number];
export const budgetLimit = 100_000;
export const earlyPaymentPercent = 95;
export const negotiationOptions = ["early", "late"] as const;
export type NegotiationChoice = (typeof negotiationOptions)[number];

export function parseBudgetAmount(raw: string): number | null {
  if (!/^[0-9]+$/.test(raw)) return null;
  const amount = Number(raw);
  return amount <= budgetLimit ? amount : null;
}

export function nextMonthBudget(
  { cash, due }: Pick<Metrics, "cash" | "due">,
  arrival: Arrival,
  expense: number,
  goal: number,
) {
  const received = arrival === "unpaid" ? 0 : due;
  const afterExpense = cash + (arrival === "day7" ? received : 0) - expense;
  const monthEnd = cash + received - expense;
  const canSave = Math.min(goal, Math.max(0, monthEnd));

  return {
    received,
    outstanding: due - received,
    afterExpense,
    monthEnd,
    canSave,
    savingsGap: goal - canSave,
  };
}

export function negotiatePayment(
  { cash, due }: Pick<Metrics, "cash" | "due">,
  choice: NegotiationChoice,
  expense: number,
  goal: number,
) {
  const early = choice === "early";
  const payment = early ? Math.round(due * earlyPaymentPercent / 100) : due;

  return {
    ...nextMonthBudget({ cash, due: payment }, early ? "day7" : "day21", expense, goal),
    waived: due - payment,
  };
}
