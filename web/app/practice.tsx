import { ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Camera, Check, Clapperboard, GitCompareArrows, History, PencilRuler, RotateCcw, Wallet } from "lucide-react";
import { useRef, type Dispatch, type SetStateAction } from "react";
import { ledger, practiceTargets, scenarios, stages, targetGaps, tr, type Localized, type Language, type Scenario, type Choice, type Metrics } from "@/lib/scenarios";
import { savePath, type Workspace } from "@/lib/storage";
import { focusContent, useContentTransition } from "./navigation";
import { DeskArt } from "./art";
import { BudgetPractice, freshBudget, type BudgetDraft } from "./budget-practice";
import { money, number, type Update } from "./shared";

const icons = [PencilRuler, Clapperboard, Camera];

const metricNames = {
  agreed: ["議定總額", "Agreed total"],
  due: ["未收款", "Outstanding"],
  paid: ["已收款", "Received"],
  hours: ["工時", "Hours worked"],
  cost: ["已付成本", "Costs paid"],
  cash: ["可用現金", "Cash available"],
  hourly: ["實際時薪", "Effective hourly rate"],
} satisfies Record<keyof Metrics, Localized>;

function stageCopy(scenario: Scenario, path: Choice[], lang: Language) {
  const l = (text: Localized) => tr(lang, text);
  const m = (value: number) => money(lang, value);
  const current = ledger(scenario, path);
  switch (path.length) {
    case 0:
      return {
        question: ["這一單，你打算怎麼報價？", "What will you quote for this job?"] as const,
        context: l([`範圍是${l(scenario.scope)}，預計投入 ${scenario.hours} 小時、先付 ${m(scenario.cost)}。`, `The scope is ${l(scenario.scope)}, with ${scenario.hours} hours of work and ${m(scenario.cost)} in upfront costs.`]),
        options: [
          [l(["用入門價接案", "Offer a starter price"]), l([`以 ${m(scenario.low)} 成交，工作範圍維持原案。`, `Agree on ${m(scenario.low)} for the original scope.`])],
          [l(["用完整工時報價", "Price the full workload"]), l([`以 ${m(scenario.full)} 成交，工作範圍維持原案。`, `Agree on ${m(scenario.full)} for the same scope.`])],
        ],
      };
    case 1:
      return {
        question: ["開工前，先收多少款？", "How much will you collect before starting?"] as const,
        context: l([`對方已接受 ${m(current.agreed)} 的報價。現在要確定付款方式，並墊付 ${m(scenario.cost)} 的成本。`, `They accepted your ${m(current.agreed)} quote. Set payment terms before spending ${m(scenario.cost)} on the job.`]),
        options: [
          [l(["交付後一次請款", "Invoice the full amount at delivery"]), l(["開工前收款為 0，先用手頭的錢付成本。", "Collect nothing upfront and cover costs from your cash."])],
          [l(["開工前收 40% 訂金", "Collect a 40% deposit"]), l([`先收到 ${m(Math.round(current.agreed * .4))} 再開工，交付時請領尾款。`, `Receive ${m(Math.round(current.agreed * .4))} before starting, with the balance due on delivery.`])],
        ],
      };
    case 2:
      return {
        question: ["客戶臨時加工作，你會怎麼談？", "How will you handle a scope change?"] as const,
        context: l([`原案做完了，對方想${l(scenario.change)}。加做需要 ${scenario.extraHours} 小時，成本增加 ${m(scenario.extraCost)}。`, `The original work is done. The client asks for ${l(scenario.change)}, adding ${scenario.extraHours} hours and ${m(scenario.extraCost)} in costs.`]),
        options: [
          [l(["按原價加做", "Include it at the original price"]), l(["完成追加工作，總價維持不變。", "Deliver the extra work at the existing fee."])],
          [l(["確認加價再做", "Agree on an add-on fee first"]), l([`先取得客戶同意，再以 ${m(scenario.extraFee)} 加做。`, `Get the client’s approval for ${m(scenario.extraFee)} before doing the extra work.`])],
        ],
      };
    default:
      return {
        question: ["尾款要延後，你會怎麼處理？", "The balance is late. What will you do?"] as const,
        context: l([`交付後仍有 ${m(current.due)} 待收。客戶想延後到下個月付款。決定本月底的處理方式。`, `You’ve delivered, and ${m(current.due)} remains unpaid. The client asks to pay next month. Decide what happens by this month’s end.`]),
        options: [
          [l(["同意下個月再收", "Agree to wait until next month"]), l(["本月底沒有新進帳，全部餘額仍待收。", "No additional cash comes in by month-end. The full balance remains open."])],
          [l(["花一小時談分期", "Spend one hour arranging a split payment"]), l([`本月底先收到 ${m(Math.round(current.due / 2))}，其餘下月到期。`, `Collect ${m(Math.round(current.due / 2))} by month-end and leave the rest due next month.`])],
        ],
      };
  }
}

function metricValue(lang: Language, metric: keyof Metrics, metrics: Metrics) {
  const l = (text: Localized) => tr(lang, text);
  const value = metrics[metric];
  if (value === null) return "—";
  if (metric === "hours") return `${number(lang, value)} ${l(["小時", "hr"])}`;
  if (metric === "hourly") return `${money(lang, value, "TWD", 2)}`;
  return money(lang, value);
}

export function Practice({ state, update, storageError, budget, setBudget }: {
  state: Workspace;
  update: Update;
  storageError: boolean;
  budget: BudgetDraft;
  setBudget: Dispatch<SetStateAction<BudgetDraft>>;
}) {
  const { lang, scenario: id } = state;
  const l = (text: Localized) => tr(lang, text);
  const index = scenarios.findIndex((item) => item.id === id);
  const scenario = scenarios[index];
  const practice = state.practice[id];
  const { path, history, baseline } = practice;
  const done = path.length === stages.length;
  const { question, context, options } = stageCopy(scenario, path, lang);
  const metrics = ledger(scenario, path);
  const targets = practiceTargets[id];
  const gaps = targetGaps(id, metrics);
  const m = (amount: number) => money(lang, amount);
  const cashLabel = metrics.cash < 0 ? l(["現金缺口", "Cash shortfall"]) : l(metricNames.cash);
  const upfrontCash = ledger(scenario, path.slice(0, 2)).cash;
  const paidChange = ledger(scenario, [path[0], path[1], 1, path[3]]);
  const feedback = upfrontCash < 0
    ? l([`開工時短缺 ${money(lang, -upfrontCash)}。重試訂金步驟，看看提前入帳能補多少缺口。`, `You were short by ${money(lang, -upfrontCash)} when work began. Revisit the deposit decision to see how much early payment could cover.`])
    : path[2] === 0
      ? l([`免費追加拉低了實際時薪。若先談加價，這條路徑的實際時薪會是 ${money(lang, paidChange.hourly ?? 0, "TWD", 2)}。`, `Including the extra work for free reduced your effective hourly rate. Agreeing on the add-on fee would bring this path to ${money(lang, paidChange.hourly ?? 0, "TWD", 2)} per hour.`])
      : path[3] === 0
        ? l(["同意延後付款後，尾款整筆仍待收。重試收款步驟，看看分期能讓多少錢在月底前進帳。", "After agreeing to a delay, the entire balance is still unpaid. Revisit payment to see how much a split payment would bring in by month-end."])
        : l(["分期讓一部分尾款提早入帳，但多花了一小時。比較兩種收款方式，看看現金和時薪各差多少。", "The split payment brought in cash earlier and took an extra hour. Compare both options to see how cash and hourly earnings changed."]);
  const comparison = baseline === null ? null : history[baseline];
  const previousMetrics = comparison ? ledger(scenario, comparison) : null;
  const heading = useRef<HTMLHeadingElement>(null);
  const budgetHeading = useRef<HTMLHeadingElement>(null);
  const negotiationHeading = useRef<HTMLHeadingElement>(null);
  const comparisonHeading = useRef<HTMLHeadingElement>(null);
  const questionContent = useContentTransition(`${id}:${path.length}`);
  const heroContent = useContentTransition(id);
  const focusStage = (deliberate = false) => requestAnimationFrame(() => {
    focusContent(heading.current, deliberate, questionContent.current?.querySelector("button"));
  });

  function choose(choice: Choice) {
    update((current) => {
      const attempt = current.practice[id];
      if (attempt.path.length !== path.length) return current;
      return { ...current, practice: { ...current.practice, [id]: { ...attempt, path: [...attempt.path, choice] } } };
    });
    focusStage();
  }

  function rewind(step: number) {
    setBudget(freshBudget());
    update((current) => {
      const attempt = current.practice[id];
      if (step >= attempt.path.length) return current;
      return { ...current, practice: { ...current.practice, [id]: { ...savePath(attempt), path: attempt.path.slice(0, step) } } };
    });
    focusStage();
  }

  return (
    <>
      <div className="page-heading">
        <div><h1>{l(["接案練習室", "Freelance Practice"])}</h1><p>{l(["接案收入與現金流練習。從報價、談範圍到收尾款，看看每一步怎麼改變手上的現金。", "Practice managing freelance income and cash flow, from quoting and negotiating scope to getting paid."])}</p></div>
        <span className="quiet-tag"><span />{storageError ? l(["僅限本次練習", "This session only"]) : l(["進度留在這個瀏覽器", "Progress stays in this browser"])}</span>
      </div>

      <section className="case-hero" data-case={id} aria-labelledby="case-title">
        <div className="hero-copy content-transition" ref={heroContent}>
          <div className="case-kicker"><span className="case-number">0{index + 1}</span>{l(["接案情境", "PRACTICE CASE"])} <span aria-hidden="true">/</span> {l(scenario.kind)}</div>
          <h2 id="case-title">{l(scenario.title)}</h2>
          <p>{l(scenario.brief)}</p>
          <button className="hero-link" onClick={() => focusStage(true)}>{done ? l(["查看結果", "See results"]) : path.length ? l(["繼續練習", "Continue practice"]) : l(["開始抉擇", "Make your first choice"])} <ArrowDown size={16} /></button>
        </div>
        <DeskArt scenario={id} />
      </section>

      <nav className="case-picker" aria-label={l(["選擇情境", "Choose a case"])}>
        <span className="case-picker-label">{l(["選擇情境", "CASES"])}</span>
        {scenarios.map((item, itemIndex) => {
          const Icon = icons[itemIndex];
          return <button key={item.id} aria-pressed={id === item.id} onClick={() => {
            if (item.id === id) return;
            setBudget(freshBudget());
            update((current) => ({ ...current, scenario: item.id }));
          }}>
            <Icon size={17} aria-hidden="true" /><span>{l(item.kind)}</span> {state.practice[item.id].path.length === 4 && <Check size={14} aria-label={l(["已完成", "Completed"])} />}
          </button>;
        })}
      </nav>

      <div className="work-grid">
        <section className="decision" aria-labelledby="decision-title">
          <div className="section-top"><span className="eyebrow">{l(["你的決策", "YOUR DECISIONS"])}</span><span className="step-count">{String(Math.min(path.length + 1, 4)).padStart(2, "0")} <span>/ 04</span></span></div>
          <ol className="steps">
            {stages.map((stage, step) => (
              <li key={stage[1]} data-status={step < path.length ? "past" : step === path.length ? "now" : "next"} aria-current={step === path.length ? "step" : undefined}>
                {step < path.length ? <button className="step" onClick={() => rewind(step)} title={l(["回到這一步", "Return to this step"])}><Check size={13} />{l(stage)}</button> : <span className="step"><span className="step-dot">{step + 1}</span>{l(stage)}</span>}
              </li>
            ))}
          </ol>
          <div className="content-transition" ref={questionContent}>
            <h2 id="decision-title" className="decision-title" tabIndex={-1} ref={heading}>{done ? l(["這一案的月底結果", "Your month-end outcome"]) : l(question)}</h2>
            <p className="decision-context">{done ? l([`月底${cashLabel}為 ${money(lang, Math.abs(metrics.cash))}，另外有 ${money(lang, metrics.due)} 還沒收到。回到先前步驟，可以走另一條路。`, `${cashLabel} at month-end is ${money(lang, Math.abs(metrics.cash))}, with ${money(lang, metrics.due)} still outstanding. Revisit an earlier decision to try another path.`]) : context}</p>
            <div className="practice-targets">
              <p><strong>{l(["雙重練習目標", "Two practice targets"])}</strong></p>
              <p>{l([
                `議定總額不超過客戶預算 ${m(targets.budget)}，本月底現金至少 ${m(targets.cash)}。`,
                `Keep the agreed total within the client’s ${m(targets.budget)} budget and end this month with at least ${m(targets.cash)} in cash.`,
              ])}</p>
              {done && <>
                <ul>
                  <li>{gaps.overBudget > 0
                    ? l([`超出客戶預算 ${m(gaps.overBudget)}`, `Over the client’s budget by ${m(gaps.overBudget)}`])
                    : l([`符合客戶預算，剩餘 ${m(targets.budget - metrics.agreed)}`, `Within the client’s budget, with ${m(targets.budget - metrics.agreed)} left`])}</li>
                  <li>{gaps.cashShortfall > 0
                    ? l([`距月底現金目標還差 ${m(gaps.cashShortfall)}`, `${m(gaps.cashShortfall)} short of the month-end cash target`])
                    : l([`達到月底現金目標，高出 ${m(metrics.cash - targets.cash)}`, `Month-end cash target met, with ${m(metrics.cash - targets.cash)} to spare`])}</li>
                </ul>
                {(gaps.overBudget > 0 || gaps.cashShortfall > 0) && <p>{l([
                  "可以回到前面的步驟重試。和客戶再談工作範圍或收款時間時，你會先談哪一項？",
                  "You can revisit an earlier step. If you renegotiated with the client, would you start with scope or payment timing?",
                ])}</p>}
              </>}
            </div>
            {done && <p className="feedback">{feedback}</p>}
            {!done && <div className="choices">
              {options.map(([title, description], option) => (
                <button className="choice" key={title} onClick={() => choose(option as Choice)}>
                  <span className="choice-letter">{option === 0 ? "A" : "B"}</span><span><strong>{title}</strong><small>{description}</small></span><ArrowRight className="choice-arrow" size={18} />
                </button>
              ))}
            </div>}
            {path.length > 0 && <div className="decision-actions">
              {done && <button className="primary" onClick={() => focusContent(budgetHeading.current, true)}>{l(["試做下月預算", "Try next month’s budget"])}<ArrowDown size={17} aria-hidden="true" /></button>}
              {done && <button className="secondary" aria-controls="negotiation" aria-expanded={budget.negotiationOpen} onClick={() => {
                setBudget((current) => ({ ...current, negotiationOpen: true }));
                requestAnimationFrame(() => focusContent(negotiationHeading.current, true));
              }}>{l(["挑戰客戶議價", "Try the client negotiation"])}<ArrowDown size={17} aria-hidden="true" /></button>}
              <button className="subtle" onClick={() => rewind(done ? 0 : path.length - 1)}>{done ? <RotateCcw size={17} /> : <ArrowLeft size={17} />}{done ? l(["重玩這個情境", "Replay this case"]) : l(["回上一步並保存原路徑", "Go back and save this path"])}</button>
              {previousMetrics && <button className="subtle" onClick={() => focusContent(comparisonHeading.current, true)}><GitCompareArrows size={17} />{l(["比較路徑", "Compare paths"])}</button>}
            </div>}
          </div>
          <p className="scenario-note">{l(["本案為虛構練習情境，金額與客戶反應皆為情境設定。幣別為新臺幣。", "This is a fictional practice case. Amounts and client responses are scenario assumptions. Currency: TWD."])}</p>
        </section>

        <aside className="ledger" aria-labelledby="ledger-title">
          <span className="ledger-icon"><Wallet size={18} /></span>
          <h2 id="ledger-title">{l(["現金流快照", "Cash snapshot"])}</h2>
          <p className="ledger-sub">{l(["依目前選擇更新", "Updates with each decision"])}</p>
          <div className="cash-callout" data-deficit={metrics.cash < 0} aria-live="polite">
            <div><span>{cashLabel}</span><strong>{money(lang, Math.abs(metrics.cash))}</strong></div>
            <span className="cash-arrow">{metrics.cash >= scenario.opening ? <ArrowUpRight size={22} /> : <ArrowDownRight size={22} />}</span>
          </div>
          <p className="cash-formula">{l(["起始現金", "Starting cash"])} {money(lang, scenario.opening)} {l(["＋實收－已付成本", "+ received − costs paid"])}</p>
          <dl className="ledger-rows">
            {(["agreed", "paid", "due", "cost", "hours", "hourly"] as const).map((metric) => <div key={metric}><dt>{l(metricNames[metric])}</dt><dd>{metricValue(lang, metric, metrics)}</dd></div>)}
          </dl>
          <p className="cash-formula">{l(["實際時薪＝（議定總額－已付成本）÷ 工時，包含待收款。", "Effective hourly rate = (agreed total − costs paid) ÷ hours, including amounts still owed."])}</p>
        </aside>
      </div>

      {done && <BudgetPractice lang={lang} metrics={metrics} draft={budget} setDraft={setBudget}
        heading={budgetHeading} negotiationHeading={negotiationHeading} scenarioTitle={scenario.title} />}

      {previousMetrics && comparison && <section className="comparison" aria-labelledby="comparison-title">
        <div className="comparison-head">
          <div><span className="eyebrow"><History size={15} /> {l(["練習歷程", "PRACTICE HISTORY"])}</span><h2 ref={comparisonHeading} tabIndex={-1} id="comparison-title">{l(["把兩條路放在一起看", "Compare your two paths"])}</h2></div>
          <label>{l(["比較的歷程", "Compare with"])}<select value={baseline ?? ""} onChange={(event) => {
            const selected = Number(event.currentTarget.value);
            update((current) => ({ ...current, practice: { ...current.practice, [id]: { ...current.practice[id], baseline: selected } } }));
          }}>{history.map((attempt, i) => <option value={i} key={i}>{l([`路徑 ${i + 1} · ${attempt.length}/4 步 · ${attempt.map((c) => c === 0 ? "A" : "B").join("–")}`, `Path ${i + 1} · ${attempt.length}/4 steps · ${attempt.map((c) => c === 0 ? "A" : "B").join("–")}`])}</option>)}</select></label>
        </div>
        <p>{l(["比較的是各路徑到目前完成步驟的累計結果。", "Each column shows the accumulated results at that path’s latest completed step."])}</p>
        <table>
          <thead><tr><th scope="col">{l(["指標", "Metric"])}</th><th scope="col">{l([`原路徑 ${comparison.length}/4`, `Saved path ${comparison.length}/4`])}</th><th scope="col">{l([`目前路徑 ${path.length}/4`, `Current path ${path.length}/4`])}</th></tr></thead>
          <tbody>{(["cash", "due", "paid", "hours", "cost", "hourly", "agreed"] as const).map((metric) => <tr key={metric}><th scope="row">{l(metricNames[metric])}</th><td>{metricValue(lang, metric, previousMetrics)}</td><td>{metricValue(lang, metric, metrics)}</td></tr>)}</tbody>
        </table>
      </section>}
    </>
  );
}
