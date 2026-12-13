import { Calculator, Check, ClipboardList, Download, Printer } from "lucide-react";
import { fieldLimits, fields, priceQuote, type Field, type QuoteInput } from "@/lib/quote";
import { tr, type Localized } from "@/lib/scenarios";
import type { Workspace } from "@/lib/storage";
import { money, number, type Update } from "./shared";
import { CashCheck } from "./cash-check";

const labels = {
  cost: ["直接成本", "Direct costs"],
  hours: ["製作工時", "Production hours"],
  rate: ["目標時薪", "Target hourly rate"],
  revisions: ["包含修改輪次", "Included revision rounds"],
  revisionHours: ["每輪修改工時", "Hours per revision"],
  deposit: ["開工訂金（%）", "Upfront deposit (%)"],
  terms: ["交付後尾款期限（天）", "Balance due after delivery (days)"],
} satisfies Record<Field, Localized>;

const checklist = [
  ["確認交付物、檔案格式與日期", "Confirm deliverables, file formats, and dates"],
  ["說清楚包含的修改輪次與追加報價方式", "Specify revision rounds and how extra work is priced"],
  ["確認訂金入帳與尾款付款期限", "Confirm the deposit and balance deadline"],
  ["留下雙方確認的報價與付款紀錄", "Keep the approved quote and payment records"],
] as const;

export function QuoteTool({ state, update }: { state: Workspace; update: Update }) {
  const { lang, quote } = state;
  const l = (text: Localized) => tr(lang, text);
  const { invalid, result } = priceQuote(quote);
  const m = (value: number) => money(lang, value, quote.currency);
  const title = quote.title.trim() || l(["未命名專案", "Untitled project"]);
  const checklistTitle = l(["送出前檢核", "Before you send"]);
  const rows = result ? [
    [l(["預計總工時", "Estimated hours"]), `${number(lang, result.totalHours)} ${l(["小時", "hr"])}`],
    [l(["工時費", "Labor"]), m(result.labor)],
    [l(["直接成本", "Direct costs"]), m(result.cost)],
    [l(["含修改輪次", "Revisions included"]), number(lang, Number(quote.revisions), 0)],
    [l(["開工前訂金", "Deposit before work"]), m(result.deposit)],
    [l(["交付後尾款", "Balance after delivery"]), m(result.balance)],
    [l(["尾款期限", "Balance due"]), l([`交付後 ${result.terms} 天`, `${result.terms} days after delivery`])],
  ] : [];

  function edit<K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) {
    update((current) => ({ ...current, quote: { ...current.quote, [key]: value } }));
  }

  function download() {
    if (!result) return;
    const separator = "────────────────────────";
    const text = [
      l(["個人報價單", "Project quote"]), title, `${l(["幣別", "Currency"])}  ${quote.currency}`,
      separator, `${l(["報價總額", "Quote total"])}  ${m(result.total)}`,
      ...rows.map(([label, value]) => `${label}  ${value}`), "", checklistTitle,
      ...checklist.map((item, i) => `[${state.checklist[i] ? "x" : " "}] ${l(item)}`),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "moneyshield-quote.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function field(key: Field) {
    const [min, max] = fieldLimits[key];
    const hasError = invalid.includes(key);
    return (
      <label key={key} className="field">
        <span>{l(labels[key])}</span>
        <input type="text" inputMode={key === "revisions" || key === "terms" ? "numeric" : "decimal"}
          value={quote[key]} maxLength={24} aria-invalid={hasError || undefined} aria-describedby={hasError ? `error-${key}` : undefined}
          onChange={(event) => edit(key, event.currentTarget.value)} />
        {hasError && <small id={`error-${key}`} className="field-error">
          {l([`請輸入 ${number(lang, min)}–${number(lang, max)} ${key === "revisions" || key === "terms" ? "之間的整數" : "之間的數字（最多兩位小數）"}。`, `Enter ${key === "revisions" || key === "terms" ? "a whole number" : "a number with up to two decimals"} from ${number(lang, min)} to ${number(lang, max)}.`])}
        </small>}
      </label>
    );
  }

  return (
    <>
      <div className="page-heading"><div><h1>{l(["自訂報價", "Quote Builder"])}</h1><p>{l(["把工時、修改和成本算進去，留下可以帶走的報價單。", "Price your time, revisions, and costs, then take your quote with you."])}</p></div></div>
      <div className="quote-grid">
        <section className="quote-inputs" aria-labelledby="quote-input-title">
          <span className="eyebrow"><Calculator size={16} /> {l(["報價明細", "QUOTE DETAILS"])}</span>
          <h2 id="quote-input-title">{l(["填寫案子的條件", "Set your project terms"])}</h2>
          <div className="field-grid intro-fields">
            <label className="field"><span>{l(["案名（選填）", "Project name (optional)"])}</span><input value={quote.title} maxLength={100} onChange={(event) => edit("title", event.currentTarget.value)} placeholder={l(["例：春季商品照", "e.g. Spring product photos"])} /></label>
            <div className="field"><label htmlFor="quote-currency">{l(["幣別", "Currency"])}</label><select id="quote-currency" value={quote.currency} onChange={(event) => edit("currency", event.currentTarget.value === "USD" ? "USD" : "TWD")}><option value="TWD">{l(["TWD · 新臺幣", "TWD · Taiwan dollar"])}</option><option value="USD">{l(["USD · 美元", "USD · US dollar"])}</option></select></div>
          </div>
          <fieldset><legend>{l(["工時與成本", "Time and costs"])}</legend><div className="field-grid">{fields.slice(0, 5).map(field)}</div></fieldset>
          <fieldset><legend>{l(["付款方式", "Payment terms"])}</legend><div className="field-grid">{fields.slice(5).map(field)}</div></fieldset>
          <p className="formula-note">{l(["報價＝（製作工時＋修改輪次 × 每輪工時）× 時薪＋成本。工時費與成本各自四捨五入至幣別最小單位，訂金以報價總額計算。", "Quote = (production hours + revision rounds × hours per round) × rate + costs. Labor and costs are rounded to the currency’s smallest unit. Deposit is based on the quote total."])}</p>
        </section>

        <section className="quote-sheet" aria-labelledby="quote-sheet-title">
          <div className="quote-paper">
            <span className="eyebrow">{quote.currency} / {l(["個人報價單", "PROJECT QUOTE"])}</span>
            <h2 id="quote-sheet-title">{title}</h2>
            {result ? <>
              <div className="quote-total"><span>{l(["報價總額", "Quote total"])}</span><strong>{m(result.total)}</strong></div>
              <dl className="quote-rows">{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            </> : <p role="status">{l(["修正欄位後即可產生報價單。", "Correct the fields to generate your quote."])}</p>}
          </div>
          <div className="quote-exports">
            <button className="primary" onClick={download} disabled={!result}><Download size={17} />{l(["下載 TXT", "Download TXT"])}</button>
            <button className="secondary" onClick={() => window.print()} disabled={!result}><Printer size={17} />{l(["列印／PDF", "Print / PDF"])}</button>
          </div>
          <CashCheck lang={lang} quote={quote} result={result} />
          <section className="checklist" aria-labelledby="checklist-title">
            <div className="checklist-head"><ClipboardList size={20} /><h3 id="checklist-title">{checklistTitle}</h3><span>{state.checklist.filter(Boolean).length} / 4</span></div>
            {checklist.map((item, index) => <label className="check-item" key={item[1]}>
              <input type="checkbox" checked={state.checklist[index]} onChange={(event) => {
                const checked = event.currentTarget.checked;
                update((current) => ({ ...current, checklist: current.checklist.map((value, i) => i === index ? checked : value) }));
              }} />
              <span className="check-box" aria-hidden="true">{state.checklist[index] && <Check size={13} />}</span>
              <span>{l(item)}</span>
            </label>)}
          </section>
        </section>
      </div>
    </>
  );
}
