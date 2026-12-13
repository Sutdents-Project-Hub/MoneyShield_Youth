import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { cashLimit, checkCash, dayLimit, defaultCashDraft, type CashDraft } from "@/lib/cash-check";
import { type priceQuote, type QuoteInput } from "@/lib/quote";
import { tr, type Language, type Localized } from "@/lib/scenarios";
import { money, number } from "./shared";

type CashCheckProps = {
  lang: Language;
  result: ReturnType<typeof priceQuote>["result"];
  quote: QuoteInput;
};

const fieldLabels = {
  amount: ["案件議定總額", "Agreed project fee"],
  available: ["開工前可用現金", "Cash available before work"],
  expense: ["額外支出", "Extra expense"],
  expenseDay: ["額外支出日", "Extra expense day"],
  balanceDay: ["尾款到帳日", "Balance arrival day"],
  deposit: ["試算訂金（%）", "Deposit to test (%)"],
} satisfies Record<keyof CashDraft, Localized>;

const eventLabels = {
  opening: ["期初現金", "Opening cash"],
  deposit: ["訂金入帳", "Deposit arrives"],
  cost: ["支付直接成本", "Pay direct costs"],
  balance: ["尾款入帳", "Balance arrives"],
  expense: ["支付額外支出", "Pay extra expense"],
} satisfies Record<string, Localized>;

export function CashCheck({ lang, quote, result }: CashCheckProps) {
  const l = (text: Localized) => tr(lang, text);
  return (
    <details className="cash-check">
      <summary><span>{l(["接案前現金流檢查", "Pre-project Cash Flow Check"])}</span><ChevronDown size={18} aria-hidden="true" /></summary>
      <CashCheckFields key={quote.currency} lang={lang} quote={quote} result={result} />
    </details>
  );
}

function CashCheckFields({ lang, quote, result }: CashCheckProps) {
  const [draft, setDraft] = useState(defaultCashDraft);
  const l = (text: Localized) => tr(lang, text);
  if (!result) return <p className="cash-body">{l(["修正報價欄位，再檢查現金流。", "Correct the quote fields to check cash flow."])}</p>;

  const { currency } = quote;
  const quoteTotal = result.total;
  const { fields, result: cash } = checkCash(draft, { ...result, currency, deposit: quote.deposit });
  const day = (value: number) => l([`第 ${value} 天`, `Day ${value}`]);
  const fmt = (value: number) => money(lang, value, currency);
  const m = (minor: number) => fmt(minor / (currency === "TWD" ? 1 : 100));

  function field(key: keyof CashDraft) {
    const isDay = key === "expenseDay" || key === "balanceDay";
    const monetary = key !== "deposit" && !isDay;
    const hasError = fields[key] === null;
    const maximum = number(lang, cashLimit, 0);
    const error = key === "deposit"
      ? l(["請輸入 0–100，最多兩位小數。", "Enter 0–100 with up to two decimals."])
      : isDay
        ? l([`請輸入 0–${dayLimit} 的整數。`, `Enter a whole day from 0 to ${dayLimit}.`])
        : l([`請輸入 0–${maximum} ${currency === "TWD" ? "的整數" : "（最多兩位小數）"}。`, `Enter ${currency === "TWD" ? "a whole amount" : "an amount with up to two decimals"} from 0 to ${maximum}.`]);
    const hint = key === "amount"
      ? l([`留空沿用報價 ${fmt(quoteTotal)}`, `Blank uses quote: ${fmt(quoteTotal)}`])
      : key === "deposit"
        ? l([`留空沿用報價的 ${number(lang, Number(quote.deposit))}%`, `Blank uses quote’s ${number(lang, Number(quote.deposit))}%`])
        : null;
    const id = `cash-${key}`;
    const description = [hint && `${id}-hint`, hasError && `${id}-error`].filter(Boolean).join(" ");
    return (
      <div className="field">
        <label htmlFor={id}>{l(fieldLabels[key])}{monetary ? ` (${currency})` : ""}</label>
        <input id={id} type="text" inputMode={isDay || (monetary && currency === "TWD") ? "numeric" : "decimal"}
          value={draft[key]} maxLength={24} autoComplete="off" aria-invalid={hasError || undefined}
          aria-describedby={description || undefined}
          onChange={(event) => setDraft({ ...draft, [key]: event.currentTarget.value })} />
        {hint && <small id={`${id}-hint`} className="cash-hint">{hint}</small>}
        {hasError && <small id={`${id}-error`} className="field-error">{error}</small>}
      </div>
    );
  }

  const latest = cash && (cash.endCash < 0
    ? l(["即使全收也不足", "Even full payment falls short"])
    : cash.beforeBalance < 0
      ? l([`開工前須再收 ${m(-cash.beforeBalance)}`, `Collect ${m(-cash.beforeBalance)} more before starting`])
      : cash.safeDay === null
        ? l(["無現金流期限", "No cash flow deadline"])
        : l([`${day(cash.safeDay)}，須在支出前到帳`, `${day(cash.safeDay)}, before the expense`]));

  function minimumLabel(required: number, percent: number | null) {
    return `${m(required)}${percent === null ? "" : ` · ${percent}%`}`;
  }

  const alternative = cash && (cash.endCash < 0
    ? l([`即使全收仍差 ${m(-cash.endCash)}。可談提高總價、縮減範圍或降低支出，再試算一次。`, `You’re ${m(-cash.endCash)} short even with full payment. Try a higher fee, smaller scope, or lower costs and check again.`])
    : cash.noDepositStartGap > 0
      ? l([`如果客戶拒付訂金，可請對方在開工前先付至少 ${m(cash.noDepositStartGap)} 的成本，或由對方直接支付該筆成本。調整後再確認額外支出前要收到多少。`, `If the client declines a deposit, ask them to cover at least ${m(cash.noDepositStartGap)} in costs before work, or pay those costs directly. Then check what must arrive before the extra expense.`])
      : cash.noDepositNeedsEarlyBalance
        ? l([`如果客戶拒付訂金，可改談 ${day(cash.expenseDay)} 支出前收尾款。想用折讓換早收，可調低案件議定總額，再比一次。`, `If the client declines a deposit, ask for the balance by ${day(cash.expenseDay)}, before the expense. To try a discount for faster payment, lower the agreed fee and compare again.`])
        : l(["目前即使不收訂金，也有現金支付這兩筆成本。可按交付進度談收款。", "Your cash covers both costs even without a deposit. You can negotiate payment around delivery."]));

  return (
    <div className="cash-body">
      <p>{l(["以一筆案款、報價的直接成本和一筆額外支出試算。第 0 天開工，先收訂金再付直接成本。尾款與額外支出同日，假設尾款先到。試算資料僅留在此頁。", "This check includes one project fee, the quoted direct costs, and one extra expense. On day 0, receive the deposit before paying direct costs. If the balance and extra expense fall on the same day, the balance arrives first. These inputs stay on this page."])}</p>
      <div className="field-grid cash-fields">
        {field("amount")}{field("available")}{field("expense")}{field("expenseDay")}{field("deposit")}{field("balanceDay")}
      </div>
      {cash ? <>
        <p className="cash-status" data-shortfall={cash.lowest.cash < 0} role="status">{cash.lowest.cash < 0
          ? l([`${day(cash.lowest.day)} 最多短缺 ${m(-cash.lowest.cash)}`, `Largest shortfall: ${m(-cash.lowest.cash)} on ${day(cash.lowest.day).toLowerCase()}`])
          : l(["這組條件下現金足夠", "Cash covers this plan"])}</p>
        <dl className="cash-results">
          <div><dt>{l(["尾款晚於支出時，最低訂金", "Minimum deposit if the balance comes after the expense"])}</dt>
            <dd>{cash.endCash < 0
              ? l(["即使全收也不足", "Even full payment falls short"])
              : minimumLabel(cash.minimumLate, cash.minimumLatePercent)}</dd>
            {cash.endCash >= 0 && cash.minimum !== cash.minimumLate && <p>{l([
              `按目前到帳日（${day(cash.balanceDay)}），最低為 ${minimumLabel(cash.minimum, cash.minimumPercent)}。`,
              `With the selected arrival (${day(cash.balanceDay)}), the minimum is ${minimumLabel(cash.minimum, cash.minimumPercent)}.`,
            ])}</p>}</div>
          <div><dt>{l(["以試算訂金計，最晚安全收尾款日", "Latest safe balance arrival with this deposit"])}</dt><dd>{latest}</dd></div>
        </dl>
        {cash.minimumLatePercent !== null && cash.minimumLatePercent > 0 && <p>{l(["訂金比例向上取整，確保談整數比例時仍足夠。", "The deposit rate rounds up so a whole percentage still covers the gap."])}</p>}
        <h3>{l(["現金時間線", "Cash timeline"])}</h3>
        <ol className="cash-timeline" role="list">
          {cash.timeline.map((event) => <li key={event.kind}>
            <span>{day(event.day)} · {l(eventLabels[event.kind])}{event.kind === "deposit" ? ` (${number(lang, cash.deposit)}%)` : ""}
              {event.change !== 0 && <small>{event.change > 0 ? "+" : "−"}{m(Math.abs(event.change))}</small>}</span>
            <strong data-shortfall={event.cash < 0}>{l(["餘", "Cash"])} {m(event.cash)}</strong>
          </li>)}
        </ol>
        <p className="cash-alternative">{alternative}</p>
      </> : <p role="status">{l(["修正標記的欄位，即可重新試算。", "Correct the marked fields to recalculate."])}</p>}
    </div>
  );
}
