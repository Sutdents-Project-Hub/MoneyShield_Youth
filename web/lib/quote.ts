export const fieldLimits = {
  cost: [0, 1_000_000],
  hours: [0.01, 1000],
  rate: [0.01, 100_000],
  revisions: [0, 20],
  revisionHours: [0, 100],
  deposit: [0, 100],
  terms: [0, 365],
} as const;

export type Field = keyof typeof fieldLimits;
export const fields = Object.keys(fieldLimits) as Field[];
export type QuoteInput = Record<Field, string> & { title: string; currency: "TWD" | "USD" };
export const defaultQuote: QuoteInput = {
  title: "", currency: "TWD", cost: "800", hours: "12", rate: "500",
  revisions: "2", revisionHours: "1", deposit: "40", terms: "14",
};

export function validate(field: Field, value: string): number | null {
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value.trim())) return null;
  const number = Number(value);
  const [min, max] = fieldLimits[field];
  if (number < min || number > max) return null;
  if ((field === "revisions" || field === "terms") && !Number.isInteger(number)) return null;
  return number;
}

export function scaled(value: string) {
  const [whole, fraction = ""] = value.trim().split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

export function roundRatio(numerator: number, denominator: number) {
  return Math.floor((numerator + denominator / 2) / denominator);
}

export function priceQuote(input: QuoteInput) {
  const invalid = fields.filter((field) => validate(field, input[field]) === null);
  if (invalid.length) return { invalid, result: null };
  const hundredthsOfHours = scaled(input.hours) + Number(input.revisions) * scaled(input.revisionHours);
  const unit = input.currency === "TWD" ? 1 : 100;
  const labor = roundRatio(hundredthsOfHours * scaled(input.rate) * unit, 10_000);
  const costs = roundRatio(scaled(input.cost) * unit, 100);
  const total = labor + costs;
  const upfront = roundRatio(total * scaled(input.deposit), 10_000);
  return {
    invalid,
    result: { total: total / unit, cost: costs / unit, deposit: upfront / unit, balance: (total - upfront) / unit,
      labor: labor / unit, totalHours: hundredthsOfHours / 100, terms: Number(input.terms) },
  };
}
