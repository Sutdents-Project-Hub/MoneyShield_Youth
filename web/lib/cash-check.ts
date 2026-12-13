import { roundRatio, scaled, validate, type QuoteInput } from "./quote.ts";

type Currency = QuoteInput["currency"];
export const cashLimit = 301_000_000;
export const dayLimit = 365;

export const defaultCashDraft = {
  amount: "",
  available: "0",
  expense: "0",
  expenseDay: "14",
  balanceDay: "21",
  deposit: "",
};

export type CashDraft = { [K in keyof typeof defaultCashDraft]: string };

export function cashUnits(value: string, currency: Currency) {
  const text = value.trim();
  const valid = currency === "TWD" ? /^\d{1,9}$/ : /^\d{1,9}(\.\d{1,2})?$/;
  if (!valid.test(text) || Number(text) > cashLimit) return null;
  return currency === "TWD" ? Number(text) : scaled(text);
}

export function paymentDay(value: string) {
  const text = value.trim();
  const day = Number(text);
  return /^\d{1,3}$/.test(text) && day <= dayLimit ? day : null;
}

export function checkCash(draft: CashDraft, quote: { total: number; cost: number; currency: Currency; deposit: string }) {
  const unit = quote.currency === "TWD" ? 1 : 100;
  const amount = draft.amount.trim() ? cashUnits(draft.amount, quote.currency) : Math.round(quote.total * unit);
  const available = cashUnits(draft.available, quote.currency);
  const expense = cashUnits(draft.expense, quote.currency);
  const expenseDay = paymentDay(draft.expenseDay);
  const balanceDay = paymentDay(draft.balanceDay);
  const percent = draft.deposit.trim() || quote.deposit;
  const deposit = validate("deposit", percent);

  const fields = { amount, available, expense, expenseDay, balanceDay, deposit };
  if (amount === null || available === null || expense === null || expenseDay === null || balanceDay === null || deposit === null) {
    return { fields, result: null };
  }

  const cost = Math.round(quote.cost * unit);
  const upfront = roundRatio(amount * scaled(percent), 10_000);
  const due = amount - upfront;
  const beforeBalance = available + upfront - cost;
  const endCash = available + amount - cost - expense;
  const minimumLate = Math.max(0, cost + expense - available);
  const minimum = balanceDay > expenseDay ? minimumLate : Math.max(0, cost - available);
  const percentFor = (required: number) => required <= amount && amount > 0 ? Math.ceil(required * 100 / amount) : null;
  const safeDay = beforeBalance < 0 || endCash < 0 || beforeBalance >= expense ? null : expenseDay;

  const plan = [
    { kind: "opening", day: 0, change: 0 },
    { kind: "deposit", day: 0, change: upfront },
    { kind: "cost", day: 0, change: -cost },
    { kind: "balance", day: balanceDay, change: due },
    { kind: "expense", day: expenseDay, change: -expense },
  ] as const;
  // Stable sort preserves the listed order when transactions share a day.
  let cash = available;
  const timeline = [...plan].sort((a, b) => a.day - b.day).map((entry) => {
    cash += entry.change;
    return { ...entry, cash };
  });
  const lowest = timeline.reduce((low, event) => event.cash < low.cash ? event : low);
  return {
    fields,
    result: {
      deposit, amount, beforeBalance, endCash, expenseDay, balanceDay,
      minimum, minimumPercent: percentFor(minimum), minimumLate, minimumLatePercent: percentFor(minimumLate), safeDay, timeline, lowest,
      noDepositStartGap: Math.max(0, cost - available),
      noDepositNeedsEarlyBalance: available < cost + expense,
    },
  };
}
