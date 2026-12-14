# MoneyShield Youth Web

This static frontend uses Next.js 16.5.1, React 19.3.1, and TypeScript. The entry point is `app/page.tsx`, and the interactive workspace is `app/workspace.tsx`. The app uses no backend or external APIs.

## Commands

Install Node.js 24 and pnpm 11. The manifest pins pnpm to 11.16.0. Run these commands from `web/`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [Cash Flow for Young Freelancers](http://localhost:4312/). To check the code and build the static site, run the following commands.

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

On December 13, 2026, all four checks passed on Node.js 24.16.0 and pnpm 11.16.0, including 36 unit tests. The static site builds to `web/out/`. It requires no accounts, API keys, or database. New workspaces open in English. Returning users keep their saved language, and the language button switches the interface to Traditional Chinese.

## Features and Calculations

- `lib/scenarios.ts` defines three freelance cases in TWD, with four decisions in each. The deposit is 40% of the original quote. An extra fee applies only if you choose to agree on a price for the additional work. A split payment brings in half of the outstanding amount by month-end and adds one hour of work. The deposit and split payment round to whole dollars.
- Cash = starting cash + cash received − costs paid. Agreed fee = cash received + amount still owed. Effective hourly earnings = (agreed fee − costs) ÷ hours worked. This rate includes unpaid amounts. With zero hours, the display shows “—”.
- Each case shows two fictional targets before you start. After all four decisions, check whether the agreed fee fits the client's budget and month-end cash meets its target. The budget cap and minimum cash in TWD are 6,500 and 4,000 for Illustration, 9,000 and 3,500 for Video editing, and 11,500 and 3,800 for Photography. Of the 16 complete paths per case, 5, 3, and 4, respectively, meet both targets. Choosing B at every step exceeds the client's budget in each case.
- After all four decisions, choose **Try next month’s budget** to jump to the exercise below the results. `lib/budget.ts` uses the selected path's month-end cash, including any shortfall, and the outstanding payment. By default, the balance arrives on day 21, the **Day 14 essential expense** is TWD 3,000, and the **Month-end savings goal** is TWD 1,000. Both amount fields accept whole numbers from 0 to 100,000. Invalid inputs hide the ledger, savings results, and comparison.
- Next month's budget has one essential expense and one possible final payment. The day 14 balance equals opening cash plus payments collected by the time of the expense, minus that expense. The month-end balance uses all payments collected by month-end and subtracts the expense once. A negative balance shows a cash shortfall. You can save any month-end surplus up to the goal. A zero balance or shortfall leaves nothing to save. The savings gap is the goal minus the amount available to save. The exercise compares all three arrival timings side by side and lets you retry the comprehension question.
- Open **Try the client negotiation** from the four-step results or **Try a discount for earlier payment** from the budget exercise. The offers are 95% of the outstanding payment on day 7, rounded to whole dollars with the rest waived, or full payment on day 21. Choose one offer to compare cash balances and the amount waived under both offers. Both calculations use the day 14 expense and month-end savings goal. The original case ledger stays intact.
- Choose **Print cash flow worksheet** from the budget exercise. It includes the current case and amounts, space to work through the original three arrival timings and the day 7 discount by hand, and an answer key below a fold line. The answer key uses the budget and negotiation formulas in `lib/budget.ts`. Use the browser to print a black-and-white A4 sheet or save a PDF. Invalid amounts disable the button and remove the worksheet so an earlier answer cannot print.
- `lib/storage.ts` tracks paths, history, and comparison baselines separately for each case. Going back a step or replaying saves the previous path. Identical paths are deduplicated. Comparisons show the totals through each path's latest step, including paths with fewer than four decisions.
- In `lib/quote.ts`, the quote equals (production hours + revision rounds × hours per revision) × hourly rate + direct costs. The code rounds labor and direct costs separately to whole TWD or USD cents, then uses their total to compute the deposit. The balance is the total minus the deposit. Integer ratios avoid binary floating-point rounding errors. For example, 0.29 hours × 750 TWD rounds to 218 TWD, and 0.29 hours × 125.50 USD rounds to 36.40 USD.
- Inputs accept up to two decimal places. Revision rounds and days until the balance is due must be integers. Direct costs, revision rounds, and hours per revision may be zero. Production hours and the hourly rate must be at least 0.01. See `fieldLimits` for the other bounds. Invalid fields prevent the quote from generating and disable exports.
- **Download TXT** includes the quote and checklist status. **Print / PDF** opens the browser print dialog and applies print styles. The app has no separate PDF generator.

## Pre-project Cash Flow Check

In **Quote Builder**, expand **Pre-project Cash Flow Check** below the quote results. Enter **Agreed project fee**, **Cash available before work**, **Extra expense**, **Extra expense day**, **Balance arrival day**, and **Deposit to test (%)**. If you leave the fee or deposit percentage blank, the check uses the corresponding quote value. It takes direct costs from the quote and starts with zero available cash and zero extra expense. Each check uses one deposit, one direct cost, one extra expense, and one final payment. The timeline starts when work begins on day 0, while the client-facing **Balance due after delivery (days)** field counts from delivery.

- On day 0, the deposit arrives before you pay direct costs. A final payment on day 0 comes after direct costs. If the balance and extra expense fall on the same day, the timeline assumes the balance arrives first. It calculates the remaining cash after each transaction and identifies the largest deficit. The minimum deposit equals the costs and expenses payable before the balance arrives, minus available cash, with a floor of zero. Where the deposit is feasible, divide the minimum by the agreed fee and round the percentage up to a whole number. The percentage is unavailable if the fee is zero or the required deposit exceeds the fee.
- First, the check uses your chosen deposit to see whether you can cover direct costs at the start. Then it checks whether you can cover everything with full payment. If you already have enough for the extra expense after paying direct costs, the result reads **No cash flow deadline**. If you need the balance to cover that expense, the payment must arrive before it, including earlier that same day. If your available cash plus the full fee falls short, the check shows the shortfall and prompts you to revisit the fee, scope, or costs.
- The three amount fields accept values from 0 to 301,000,000, in whole TWD or USD to the cent. Days range from 0 to 365 and the deposit ranges from 0% to 100% with up to two decimal places. The check rounds the deposit to the smallest currency unit and calculates balances in integer units. A blank cash, expense, or day field, or any other invalid input, pauses the calculation and shows a message beside the field.
- For a demo, set **Direct costs** to TWD 1,150 and **Upfront deposit (%)** to 40 in the quote. In the check, enter an agreed fee of 4,600, available cash of 2,500, an extra expense of 3,000 on day 14, and payment of the balance on day 21. Late payment requires collecting at least 1,650 upfront, or 36% as a whole percentage. At 40%, 190 remains after the day 14 expense. Set the deposit to 0% and you still receive the full fee on day 21, but you fall 1,650 short on day 14. Change the balance arrival to day 14 and it arrives before the expense, leaving 2,950 after you pay it. With a revised fee of 4,200, a day 21 balance, and a 40% deposit, day 14 ends with 30.
- The check stores its inputs in Quote Builder memory. Collapsing it or changing languages preserves the inputs when the currency stays the same. Changing currency, leaving Quote Builder, resetting the workspace, or reloading clears them. Check inputs stay out of `localStorage`, the client-facing quote, TXT, and print or PDF output. The check requires only amounts, percentages, and days.

## Focus, Scrolling, and Transitions

Selecting a case preserves the scroll position and button focus. **Make your first choice** and **Compare paths** move focus to the relevant headings. Answering a question, going back, replaying, or switching workspace views first moves reading focus with `preventScroll`. The scroll position stays put if the question and first control are in view. Otherwise, the app scrolls them into view. View, case, and question changes use a 160 ms fade-in with a 3 px shift. The DOM stays in place, and edits to quotes or amounts do not replay the transition. Reduced-motion and print styles disable transitions.

**Try next month’s budget** moves focus to the exercise heading. The next Tab reaches the payment timing options. Amount changes update results as you type without stealing focus. Retrying the comprehension question returns focus to the first answer.

Opening the negotiation moves focus to its heading. You can proceed to the shared amount fields or choose a different payment offer. **Try the negotiation again** clears the choice and returns focus to the first offer.

The December 12, 2026 checks used a local static build in a standalone Chromium browser. At 390 × 720 px, switching cases preserved `scrollY=200`. At 390 × 680 px, answering from `scrollY=900` moved the page to 846. Further keyboard answers and replaying preserved that position, with the heading about 21 px from the top. At 1440 × 1000 px, answering an already visible question preserved `scrollY=150`. The checks covered comparison navigation, quote input focus, reduced motion, and disabled print animations. Physical phones and screen readers remain untested.

## Storage and Testing Limits

The `moneyshield-youth:v1` key in `localStorage` stores language, view, progress in each case, the quote, and its checklist. Confirming **Reset workspace** restores the defaults. Invalid JSON falls back to defaults. Recovery filters invalid paths and history and remaps the comparison baseline using the original history indexes. Restored quote strings go through quote validation. When storage is blocked, the workspace shows a warning and the localized **This session only** label. The workspace remains usable in memory.

Budget amounts, payment timing, the comprehension answer, and negotiation state in `app/budget-practice.tsx` persist only for the current exercise in memory. Switching languages or visiting Quote Builder and coming back preserves the draft. Switching cases, going back a step, replaying, confirming reset, or reloading restores the defaults.

`tests/*.test.ts` covers the ledgers, cash, hours, deposits, conservation of amounts across all complete two-choice paths, saved path deduplication and recovery, corrupt state, quote validation, and rounding. `tests/budget.test.ts` covers three payment timings for each of the 48 complete paths across the three cases. It also checks midmonth and month-end shortfalls, the savings cap, zero values, and input bounds. Browser checks covered both languages, path comparisons, quoting, downloads, print styles, resetting, and storage failure. Participant testing, full cross-browser testing, and formal competition acceptance remain pending.

On December 13, 2026, the earlier build with next month's budget passed lint, type checking, 25 tests, and the static build on Node.js 24.16.0 and pnpm 11.16.0. Playwright Chromium checks used the local static preview on port 4412 in Traditional Chinese and English at 320, 390, 768, and 1440 px. Checks covered keyboard changes to payment timing, amount validation, the comprehension question, draft reset, path comparison, TXT download, and print styles. axe-core found no WCAG 2 and 2.1 Level A or AA violations in the eight viewport and language combinations checked.

Later that day, with both targets, client negotiation, and the worksheet in place, lint, type checking, 29 tests, the static build, and `git diff --check` passed. Negotiation tests covered all 48 paths across the three cases, including early and late payment, discount rounding, negative balances, and conservation of the outstanding amount. Chromium produced one A4 page per language when both budget amount fields were set to TWD 100,000. Physical printers, physical phones, and screen readers remain untested.

After the Pre-project Cash Flow Check was added that day, lint, type checking, 36 tests, the static build, and `git diff --check` passed. Playwright Chromium checks at 320, 390, and 1440 px covered quoting in both languages, keyboard focus and scrolling when expanding the check, TWD and USD, zero, out-of-range and blank inputs, same-day transaction order, clearing the check, persistence across language changes, browser storage, TXT downloads, and PDF contents. The checks also covered the four decisions, dual targets, next month's comparison, negotiation, path comparison, and the A4 worksheet at 390 px in Traditional Chinese and 320 px in English. The checks covered the local static build in Chromium. Physical printers, physical phones, and assistive technology remain untested.

See the [competition research](../docs/competition.md) for the lesson sources and limits of the demonstration.
