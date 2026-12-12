import { CalendarDays, Printer } from "lucide-react";
import { useRef, type Dispatch, type SetStateAction } from "react";
import { arrivalOptions, budgetLimit, earlyPaymentPercent, negotiatePayment, negotiationOptions, nextMonthBudget, parseBudgetAmount, type Arrival, type NegotiationChoice } from "@/lib/budget";
import { tr, type Language, type Localized, type Metrics } from "@/lib/scenarios";
import { money, number } from "./shared";
import { focusContent } from "./navigation";
import { CashWorksheet } from "./cash-worksheet";

const arrivals = {
  day7: ["第 7 天到帳", "Day 7"],
  day21: ["第 21 天到帳", "Day 21"],
  unpaid: ["整月未到帳", "No payment this month"],
} satisfies Record<Arrival, Localized>;

const answers = [
  ["只改變第 14 天的餘額", "Only the day 14 balance"],
  ["只改變月底的餘額", "Only the month-end balance"],
  ["兩個時間點的餘額都改變", "Both balances"],
] as const;

export type BudgetDraft = {
  arrival: Arrival;
  expense: string;
  goal: string;
  answer: number | null;
  negotiationOpen: boolean;
  negotiation: NegotiationChoice | null;
};

export function freshBudget(): BudgetDraft {
  return { arrival: "day21", expense: "3000", goal: "1000", answer: null, negotiationOpen: false, negotiation: null };
}

type BudgetProps = {
  lang: Language;
  metrics: Pick<Metrics, "cash" | "due">;
  draft: BudgetDraft;
  setDraft: Dispatch<SetStateAction<BudgetDraft>>;
  heading: React.RefObject<HTMLHeadingElement | null>;
  negotiationHeading: React.RefObject<HTMLHeadingElement | null>;
  scenarioTitle: Localized;
};

function Balance({ lang, value }: { lang: Language; value: number }) {
  return <span className="budget-balance" data-shortfall={value < 0}>
    {value < 0 && <span>{tr(lang, ["資金缺口", "Cash shortfall"])} </span>}
    {money(lang, Math.abs(value))}
  </span>;
}

function BudgetAmount({
  lang, field, label, value, onChange,
}: {
  lang: Language;
  field: "expense" | "goal";
  label: Localized;
  value: string;
  onChange: (value: string) => void;
}) {
  const l = (copy: Localized) => tr(lang, copy);
  const invalid = parseBudgetAmount(value) === null;
  const id = `budget-${field}`;
  const limit = number(lang, budgetLimit, 0);
  return <div className="field">
    <label htmlFor={id}>{l(label)}</label>
    <input id={id} type="text" inputMode="numeric" value={value}
      onChange={(event) => onChange(event.currentTarget.value)}
      aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-error` : "budget-units"} />
    {invalid && <span id={`${id}-error`} className="field-error">{l([
      `請輸入 0 至 ${limit} 的整數。`, `Enter a whole number from 0 to ${limit}.`,
    ])}</span>}
  </div>;
}

export function BudgetPractice({ lang, metrics, draft, setDraft, heading, negotiationHeading, scenarioTitle }: BudgetProps) {
  const l = (copy: Localized) => tr(lang, copy);
  const m = (amount: number) => money(lang, amount);
  const firstAnswer = useRef<HTMLButtonElement>(null);
  const firstOffer = useRef<HTMLButtonElement>(null);
  const expense = parseBudgetAmount(draft.expense);
  const goal = parseBudgetAmount(draft.goal);
  const result = expense === null || goal === null ? null : nextMonthBudget(metrics, draft.arrival, expense, goal);
  const title = ["下月預算", "Next month’s budget"] as const;
  const valid = expense !== null && goal !== null;
  const offers = draft.negotiationOpen && draft.negotiation !== null && valid
    ? negotiationOptions.map((choice) => negotiatePayment(metrics, choice, expense, goal))
    : null;
  const offerLabels = {
    early: ["接受折讓，第 7 天收款", "Offer a discount and get paid on day 7"],
    late: ["維持原價，第 21 天收款", "Keep the full price and get paid on day 21"],
  } satisfies Record<NegotiationChoice, Localized>;

  function changeAmount(field: "expense" | "goal", value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  return <section className="budget-practice" aria-labelledby="budget-title">
    <header className="budget-head">
      <span className="budget-icon"><CalendarDays size={22} aria-hidden="true" /></span>
      <div>
        <h2 id="budget-title" ref={heading} tabIndex={-1}>{l(title)}</h2>
        <p>{l([
          "虛構練習。沿用這條路徑的月底帳目，假設下月只有這筆待收尾款和一筆必要支出。",
          "Fictional exercise. Start from this path’s month-end figures and assume just one outstanding payment and one essential expense next month.",
        ])}</p>
        <p>{l([
          "預算僅供本輪試算，重玩、換案或重新整理會重設。",
          "This budget resets when you replay, switch cases, or reload the page.",
        ])}</p>
      </div>
    </header>

    <dl className="budget-opening">
      <div><dt>{l(["月初現金", "Opening cash"])}</dt><dd><Balance lang={lang} value={metrics.cash} /></dd></div>
      <div><dt>{l(["帶入的待收尾款", "Outstanding payment"])}</dt><dd>{m(metrics.due)}</dd></div>
    </dl>

    <div className="budget-grid">
      <div className="budget-controls">
        <h3>{l(["試一組預算", "Try a budget"])}</h3>
        <fieldset className="budget-arrival">
          <legend>{l(["尾款何時到帳？", "When does the payment arrive?"])}</legend>
          <div className="budget-arrival-options">
            {arrivalOptions.map((arrival) => <label key={arrival}>
              <input type="radio" name="budget-arrival" value={arrival} checked={draft.arrival === arrival}
                onChange={() => setDraft((current) => ({ ...current, arrival }))} />
              {l(arrivals[arrival])}
            </label>)}
          </div>
        </fieldset>
        <BudgetAmount lang={lang} field="expense" label={["第 14 天必要支出", "Day 14 essential expense"]}
          value={draft.expense} onChange={(value) => changeAmount("expense", value)} />
        <BudgetAmount lang={lang} field="goal" label={["月底儲蓄目標", "Month-end savings goal"]}
          value={draft.goal} onChange={(value) => changeAmount("goal", value)} />
        <p id="budget-units">{l(["幣別 TWD（新臺幣），以整元輸入。", "Enter whole amounts in TWD."])}</p>
      </div>

      <div className="budget-results">
        <h3>{l(["這個月的帳目", "Your cash timeline"])}</h3>
        {result ? <>
          <ol className="budget-timeline">
            <li>
              <strong>{l(["第 7 天", "Day 7"])}</strong>
              <span>{draft.arrival === "day7" ? l([`尾款入帳 +${m(result.received)}`, `Payment received +${m(result.received)}`]) : l(["尾款尚未入帳", "Payment still outstanding"])}</span>
            </li>
            <li>
              <strong>{l(["第 14 天", "Day 14"])}</strong>
              <span>{l([`扣除必要支出 −${m(expense ?? 0)}`, `Essential expense −${m(expense ?? 0)}`])}</span>
              <span>{l(["扣除後", "After expense"])} <Balance lang={lang} value={result.afterExpense} /></span>
            </li>
            <li>
              <strong>{l(["第 21 天", "Day 21"])}</strong>
              <span>{draft.arrival === "day21" ? l([`尾款入帳 +${m(result.received)}`, `Payment received +${m(result.received)}`])
                : draft.arrival === "day7" ? l(["尾款已在第 7 天入帳", "Payment already arrived on day 7"]) : l(["尾款尚未入帳", "Payment still outstanding"])}</span>
            </li>
            <li>
              <strong>{l(["月底", "Month-end"])}</strong>
              <span>{l(["餘額", "Balance"])} <Balance lang={lang} value={result.monthEnd} /></span>
              {result.outstanding > 0 && <span>{l(["仍待收", "Still outstanding"])} {m(result.outstanding)}</span>}
            </li>
          </ol>
          <dl className="budget-savings">
            <div><dt>{l(["可存入目標", "Can put toward goal"])}</dt><dd>{m(result.canSave)}</dd></div>
            <div><dt>{l(["距儲蓄目標還差", "Still needed for goal"])}</dt><dd>{m(result.savingsGap)}</dd></div>
          </dl>
        </> : <p className="budget-empty">{l(["請修正金額以查看預算結果。", "Correct the amounts to see your budget."])}</p>}
        <p className="budget-announcement" role="status">
          {result ? l([
            `第 14 天${result.afterExpense < 0 ? "缺口" : "餘額"} ${m(Math.abs(result.afterExpense))}，月底${result.monthEnd < 0 ? "缺口" : "餘額"} ${m(Math.abs(result.monthEnd))}，可存入目標 ${m(result.canSave)}，還差 ${m(result.savingsGap)}。`,
            `Day 14 ${result.afterExpense < 0 ? "shortfall" : "balance"} ${m(Math.abs(result.afterExpense))}. Month-end ${result.monthEnd < 0 ? "shortfall" : "balance"} ${m(Math.abs(result.monthEnd))}. Can put ${m(result.canSave)} toward the goal, with ${m(result.savingsGap)} still needed.`,
          ]) : l(["金額無效，預算結果已隱藏。", "Invalid amount. Budget results are hidden."])}
        </p>
      </div>
    </div>

    <div className="worksheet-action">
      <button type="button" className="secondary" onClick={() => { if (valid) window.print(); }} disabled={!valid}>
        <Printer size={17} aria-hidden="true" />{l(["列印現金流練習單", "Print cash flow worksheet"])}
      </button>
      <p>{valid
        ? l(["一頁 A4，依這一輪的數字手算，折起頁底答案再核對。", "One A4 page with your current figures. Fold away the answer key before working it out by hand."])
        : l(["修正上方金額後即可列印。", "Correct the amounts above to print the worksheet."])}</p>
    </div>

    {expense !== null && goal !== null && <>
      <h3 id="budget-compare-title">{l(["如果改變到帳時間？", "What if the timing changes?"])}</h3>
      <table className="budget-compare" aria-labelledby="budget-compare-title">
        <thead><tr>
          <th scope="col">{l(["尾款時間", "Payment timing"])}</th>
          <th scope="col">{l(["第 14 天扣除後", "Day 14 after expense"])}</th>
          <th scope="col">{l(["月底", "Month-end"])}</th>
        </tr></thead>
        <tbody>{arrivalOptions.map((arrival) => {
          const alternative = nextMonthBudget(metrics, arrival, expense, goal);
          return <tr key={arrival} data-selected={arrival === draft.arrival}>
            <th scope="row">{l(arrivals[arrival])}{arrival === draft.arrival && <small>{l(["目前選擇", "Selected"])}</small>}</th>
            <td><Balance lang={lang} value={alternative.afterExpense} /></td>
            <td><Balance lang={lang} value={alternative.monthEnd} /></td>
          </tr>;
        })}</tbody>
      </table>
      <p className="budget-insight">{l([
        "第 7 天和第 21 天到帳的月底餘額相同，但晚到仍可能讓第 14 天缺錢。資金缺口表示到期時還差多少現金，模型不會自動補錢。",
        "Day 7 and day 21 payments leave the same month-end balance, but a late payment can leave you short on day 14. A cash shortfall shows how much money is missing. The exercise adds no borrowing.",
      ])}</p>
    </>}

    <fieldset className="budget-quiz">
      <legend>{l(["想一想", "Check your understanding"])}</legend>
      <p id="budget-question">{l([
        "同一筆尾款從第 7 天改成第 21 天入帳，支出不變，哪個餘額會改變？",
        "The same payment moves from day 7 to day 21. With the expense unchanged, which balance changes?",
      ])}</p>
      <div className="budget-answers" role="group" aria-labelledby="budget-question">
        {answers.map((answer, index) => <button type="button" className="secondary" key={answer[1]}
          ref={index === 0 ? firstAnswer : undefined} aria-pressed={draft.answer === index}
          onClick={() => setDraft((current) => ({ ...current, answer: index }))}>{l(answer)}</button>)}
      </div>
      <div role="status">
        {draft.answer !== null && <p className="feedback">
          <strong>{draft.answer === 0 ? l(["答對了。", "That’s right. "]) : l(["再想想。", "Try again. "])}</strong>
          {l([
            "第 21 天的尾款趕不上第 14 天的支出。兩種情況都在月底前收到同一筆錢，所以月底餘額相同。",
            "A day 21 payment arrives after the day 14 expense. Both payments arrive by month-end, so the month-end balance stays the same.",
          ])}
        </p>}
      </div>
      {draft.answer !== null && <button className="subtle" onClick={() => {
        setDraft((current) => ({ ...current, answer: null }));
        firstAnswer.current?.focus();
      }}>{l(["再答一次", "Reset answer"])}</button>}
    </fieldset>

    {!draft.negotiationOpen && <button type="button" className="secondary negotiation-start" aria-controls="negotiation"
      aria-expanded={false} onClick={() => {
        setDraft((current) => ({ ...current, negotiationOpen: true }));
        requestAnimationFrame(() => focusContent(negotiationHeading.current, true));
      }}>{l(["試試折讓換早收", "Try a discount for earlier payment"])}</button>}

    <section id="negotiation" className="negotiation" aria-labelledby="negotiation-title" hidden={!draft.negotiationOpen}>
      <h3 id="negotiation-title" tabIndex={-1} ref={negotiationHeading}>{l(["客戶議價", "Client negotiation"])}</h3>
      <p>{l([
        `客戶提議第 7 天付待收尾款 ${m(metrics.due)} 的 ${earlyPaymentPercent}%，四捨五入至整元，差額免付。若維持原價，則第 21 天付清。`,
        `The client offers to pay ${earlyPaymentPercent}% of the ${m(metrics.due)} outstanding on day 7, rounded to the nearest whole dollar, with the rest waived. If you keep the full price, they pay on day 21.`,
      ])}</p>
      <p>{valid
        ? l([
          `這輪沿用上方的月初現金、第 14 天支出 ${m(expense)} 與儲蓄目標 ${m(goal)}。你會選哪個條件？`,
          `Use the opening cash above, the ${m(expense)} day 14 expense, and the ${m(goal)} savings goal. Which offer would you take?`,
        ])
        : l(["先修正上方的預算金額，再試選一種條件。", "Correct the budget amounts above before choosing an offer."])}
        {" "}<a href="#budget-expense">{l(["調整金額", "Edit amounts"])}</a>
      </p>
      <div className="budget-answers" role="group" aria-labelledby="negotiation-title">
        {negotiationOptions.map((choice, index) => <button key={choice} type="button" className="secondary"
          ref={index === 0 ? firstOffer : undefined} disabled={!valid} aria-pressed={draft.negotiation === choice}
          onClick={() => setDraft((current) => ({ ...current, negotiation: choice }))}>{l(offerLabels[choice])}</button>)}
      </div>
      <p role="status" className="budget-announcement">{offers && l([
        "已顯示兩種條件的比較，可在選項下方查看。",
        "Both offers are now compared below the choices.",
      ])}</p>
      {offers && <>
        <table className="budget-compare negotiation-compare" aria-label={l(["議價結果比較", "Compare negotiation outcomes"])}>
          <thead><tr>
            <th scope="col">{l(["收款條件", "Payment terms"])}</th>
            {negotiationOptions.map((choice) => <th scope="col" key={choice} data-selected={draft.negotiation === choice}>
              {choice === "early" ? l(["第 7 天折讓", "Day 7 with discount"]) : l(["第 21 天全額", "Day 21 in full"])}
              {draft.negotiation === choice && <small>{l(["目前選擇", "Selected"])}</small>}
            </th>)}
          </tr></thead>
          <tbody>
            <tr><th scope="row">{l(["第 14 天扣除後", "Day 14 after expense"])}</th>
              {offers.map((offer, i) => <td key={i}><Balance lang={lang} value={offer.afterExpense} /></td>)}</tr>
            <tr><th scope="row">{l(["月底餘額", "Month-end balance"])}</th>
              {offers.map((offer, i) => <td key={i}><Balance lang={lang} value={offer.monthEnd} /></td>)}</tr>
            <tr><th scope="row">{l(["少收金額", "Amount waived"])}</th>
              {offers.map((offer, i) => <td key={i}>{m(offer.waived)}</td>)}</tr>
            <tr><th scope="row">{l(["可存入目標", "Can put toward goal"])}</th>
              {offers.map((offer, i) => <td key={i}>{m(offer.canSave)}</td>)}</tr>
          </tbody>
        </table>
        <p className="budget-insight">{l([
          `提前收款讓第 14 天的現金多 ${m(offers[0].received)}。等到第 21 天可多收 ${m(offers[0].waived)}，但那筆尾款趕不上第 14 天的支出。`,
          `Early payment gives you ${m(offers[0].received)} more cash on day 14. Waiting until day 21 brings in ${m(offers[0].waived)} more, but the payment arrives after the day 14 expense.`,
        ])}</p>
        <button type="button" className="subtle" onClick={() => {
          setDraft((current) => ({ ...current, negotiation: null }));
          focusContent(firstOffer.current);
        }}>{l(["重試議價", "Try the negotiation again"])}</button>
      </>}
    </section>

    {valid && <CashWorksheet lang={lang} metrics={metrics} expense={expense} goal={goal} scenarioTitle={scenarioTitle} />}
  </section>;
}
