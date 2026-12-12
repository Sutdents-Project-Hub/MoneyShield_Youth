import type { Language } from "@/lib/scenarios";
import type { Workspace } from "@/lib/storage";

export type Update = (change: (current: Workspace) => Workspace) => void;

export function number(lang: Language, value: number, digits = 2) {
  return new Intl.NumberFormat(lang === "en" ? "en-US" : lang, { maximumFractionDigits: digits }).format(value);
}

export function money(lang: Language, value: number, currency: "TWD" | "USD" = "TWD", digits = currency === "USD" ? 2 : 0) {
  return new Intl.NumberFormat(lang === "en" ? "en-US" : lang, {
    style: "currency", currency, minimumFractionDigits: currency === "USD" ? 2 : 0, maximumFractionDigits: digits,
  }).format(value);
}
