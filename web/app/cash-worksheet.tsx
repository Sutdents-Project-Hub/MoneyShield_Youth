import { arrivalOptions, earlyPaymentPercent, negotiatePayment, nextMonthBudget } from "@/lib/budget";
import { tr, type Language, type Localized, type Metrics } from "@/lib/scenarios";
import { number } from "./shared";

const paymentLabels: readonly Localized[] = [
  ["第 7 天全額", "Day 7, in full"],
  ["第 21 天全額", "Day 21, in full"],
  ["整月未收", "No payment this month"],
  [`第 7 天收 ${earlyPaymentPercent}%`, `Day 7, at ${earlyPaymentPercent}%`],
];

export function CashWorksheet({ lang, metrics, expense, goal, scenarioTitle }: {
  lang: Language;
  metrics: Pick<Metrics, "cash" | "due">;
  expense: number;
  goal: number;
  scenarioTitle: Localized;
}) {
  const l = (copy: Localized) => tr(lang, copy);
  const n = (amount: number) => number(lang, amount, 0);
  const early = negotiatePayment(metrics, "early", expense, goal);
  const results = [...arrivalOptions.map((arrival) => nextMonthBudget(metrics, arrival, expense, goal)), early];
  const columns: readonly Localized[] = [
    ["第 7 天餘額", "Day 7 balance"],
    ["第 14 天支出後", "Day 14 after expense"],
    ["第 21 天餘額", "Day 21 balance"],
    ["月底餘額", "Month-end balance"],
    ["月底待收", "Still owed at month-end"],
    ["可存入目標", "Can put toward goal"],
  ];

  return <article className="cash-worksheet" aria-labelledby="worksheet-title">
    <header>
      <p>MoneyShield Youth</p>
      <h1 id="worksheet-title">{l(["現金流練習單", "Cash flow worksheet"])}</h1>
      <p>{l(scenarioTitle)} · {l(["虛構練習，金額為新臺幣整元（TWD）", "Fictional case, amounts in whole TWD"])}</p>
    </header>
    <dl className="worksheet-figures">
      {([
        [["月初現金", "Opening cash"], metrics.cash],
        [["待收尾款", "Outstanding payment"], metrics.due],
        [["第 14 天必要支出", "Day 14 essential expense"], expense],
        [["月底儲蓄目標", "Month-end savings goal"], goal],
      ] as const).map(([label, amount]) => <div key={label[1]}><dt>{l(label)}</dt><dd>{n(amount)}</dd></div>)}
    </dl>
    <section>
      <h2>{l(["按時間算出餘額", "Work out each balance"])}</h2>
      <p>{l([
        `每列都從月初現金重新開始。第 7 天或第 21 天只加上當天實收，第 14 天扣一次支出，沒有其他收支。折讓那列只收尾款的 ${earlyPaymentPercent}%，四捨五入至整元，差額免付。`,
        `Start each row with the opening cash. Add only what arrives on day 7 or day 21. Subtract the expense once, on day 14. Assume no other cash movements. In the discount row, collect ${earlyPaymentPercent}% of the outstanding payment, round to a whole dollar, and waive the rest.`,
      ])}</p>
      <p>{l([
        "負數表示現金缺口。先算月底餘額，再用剩下的現金存到目標為止。若有缺口，可存金額填 0。",
        "A negative balance is a cash shortfall. Work out your month-end balance before setting cash aside up to the goal. If you’re short, enter 0 for savings.",
      ])}</p>
      <table className="worksheet-exercise"><thead><tr>
        <th scope="col">{l(["收款方式", "Payment terms"])}</th>
        {columns.map((column) => <th scope="col" key={column[1]}>{l(column)}</th>)}
      </tr></thead><tbody>
        {paymentLabels.map((label) => <tr key={label[1]}><th scope="row">{l(label)}</th>
          {columns.map((column) => <td key={column[1]} />)}
        </tr>)}
      </tbody></table>
    </section>
    <section className="worksheet-reflection">
      <h2>{l(["如果你要和客戶再談", "If you negotiated with the client"])}</h2>
      <p>{l(["接受折讓會少收多少？如果等到第 21 天，第 14 天的現金有什麼差別？", "How much would you give up for early payment? How would waiting until day 21 affect your cash on day 14?"])}</p>
      <p>{l(["你會選哪個條件？用自己的數字解釋。", "Which offer would you take? Use your figures to explain."])}</p>
      <div className="worksheet-lines" aria-hidden="true"><div /><div /><div /></div>
    </section>
    <section className="worksheet-key">
      <p>{l(["沿此線把答案向後折，算完再打開", "Fold the answers back along this line before you start"])}</p>
      <h2>{l(["核對答案", "Answer key"])}</h2>
      <table><thead><tr>
        <th scope="col">{l(["收款方式", "Payment terms"])}</th>
        {columns.map((column) => <th scope="col" key={column[1]}>{l(column)}</th>)}
      </tr></thead><tbody>
        {results.map((result, index) => {
          const label = paymentLabels[index];
          const day7 = result.afterExpense + expense;
          return <tr key={label[1]}><th scope="row">{l(label)}</th>
            <td>{n(day7)}</td><td>{n(result.afterExpense)}</td><td>{n(result.monthEnd)}</td>
            <td>{n(result.monthEnd)}</td><td>{n(result.outstanding)}</td><td>{n(result.canSave)}</td>
          </tr>;
        })}
      </tbody></table>
      <p>{l([
        `折讓少收 ${n(early.waived)} 元。折讓免付後，月底待收為 0。`,
        `The discount gives up ${n(early.waived)} TWD. The waived amount leaves nothing outstanding.`,
      ])}</p>
    </section>
  </article>;
}
