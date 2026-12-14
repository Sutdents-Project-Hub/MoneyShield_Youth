# Project Scope and Verification

MoneyShield Youth is a competition and demonstration prototype for young people taking their first freelance jobs. New workspaces open in English, with a switch to Traditional Chinese. The exercises show how the agreed fee, payments received, outstanding balances, costs, cash, and hours worked affect each other. Educational outcomes remain untested with participants.

MoneyShield Youth is registered for NFTE WSI 2026–2027. Finalist status and scores are unavailable.

## Implemented Features

- Make four decisions in each of three cases: Illustration, Video editing, and Photography. Each case covers quoting, a 40% deposit option, a scope change, and a payment delay.
- See the ledger update after each choice, go back to earlier steps, save different paths, and compare them. Each case keeps its own history and progress.
- Work within a client budget and aim for a month-end cash target. After all four decisions, check for a fee over the budget or a cash shortfall, then try different combinations. These practice targets leave existing saved paths intact.
- Carry month-end cash and outstanding payments into **Next month’s budget**. Compare payment on day 7, on day 21, or after the month ends. Change the **Day 14 essential expense** and **Month-end savings goal**, and answer a comprehension question. **Client negotiation** uses the same expense and savings goal to compare the cost of getting paid earlier. A printable worksheet supports hand calculations. These exercises stay out of local storage.
- Use **Quote Builder** to create a validated TWD or USD quote with revision rounds, a deposit, a balance deadline, a checklist, a TXT download, and browser printing or PDF. Expand **Pre-project Cash Flow Check** in the quote results to test payment timing, the minimum deposit, and the latest safe day to receive the balance. Those inputs stay on the current quote page.
- Save progress locally, recover from corrupt data, see a warning if storage is blocked, confirm before resetting, and switch between Traditional Chinese and English.

## Verification Record for December 12, 2026

The December 12 checks used Node.js 24.16.0 and pnpm 11.16.0 after a local-cache installation with `pnpm install --offline --frozen-lockfile`. Lint, type checking, 19 unit tests, and the static build passed. The checks covered payments received, outstanding amounts, costs, and cash balances across all 48 complete paths in the three cases.

Playwright and Chrome checked the Traditional Chinese and English home screens at 320, 390, 768, 1024, and 1440 px. An axe-core scan found no violations of the rules checked on the home screen at 390 and 1440 px. Additional checks covered path comparison in Video editing, quote validation, TXT downloads, print styles, resetting, and reloading. With browser storage disabled, the Traditional Chinese screen displayed the localized **This session only** label and the workspace remained usable.

## Dual Targets and Negotiation Verification for December 13, 2026

The 29 unit tests passed. In Illustration, Video editing, and Photography, 5, 3, and 4 paths, respectively, met both targets. Choosing B at all four steps exceeded the client's budget in each case. In Chromium, the all-A Illustration path had an outstanding payment of TWD 4,600. The discounted payment was TWD 4,370, a TWD 230 reduction, leaving TWD 2,720 after the day 14 expense. Retrying the negotiation and selecting full payment left the original saved ledger intact. An expense above the limit removed the worksheet and disabled its print button. The English and Traditional Chinese worksheets each printed to a single A4 page, including the English example with a TWD 100,000 expense. Physical printers remain untested.

## Next Month’s Budget Verification for December 13, 2026

The unit tests covered three payment timings for each of the 48 complete paths across the three cases. They also covered zero amounts, negative balances, the savings cap, and invalid amounts. A Chromium check used all A choices in Illustration, a day 14 expense of TWD 3,000, and a savings goal of TWD 1,000. Both day 7 and day 21 payments left TWD 2,950 at month-end. Day 21 payment left a TWD 1,650 shortfall on day 14. When payment failed to arrive that month, the TWD 1,650 shortfall persisted through month-end. Changing only the deposit to 40% produced a positive day 14 balance of TWD 190 with payment on day 21. See the [demo walkthrough](competition.md#reproducible-demo).

The checks covered both languages, hiding results for invalid inputs, retrying the comprehension question, switching cases, and replaying. axe-core found no violations on the results page at 390 px in Traditional Chinese and 320 px in English under the tested conditions. Other browsers and actual assistive technology remain untested.

## Pre-project Cash Flow Check Verification for December 13, 2026

The 36 unit tests, lint, type checking, and static build passed. Chromium checked both languages at 320, 390, and 1440 px. With TWD 2,500 in available cash, TWD 1,150 in direct costs, a TWD 4,600 fee, a TWD 3,000 expense on day 14, and the balance arriving on day 21, the minimum deposit was TWD 1,650, or 36% when rounded up to a whole percent. A 40% deposit left TWD 190 on day 14. With a 0% deposit, there was a TWD 1,650 shortfall on day 14 unless the balance arrived before the expense. When the balance arrived earlier on that same day, TWD 2,950 remained after the expense.

The checks verified that the inputs stayed out of `localStorage`, TXT downloads, and PDFs. Collapsing the check or switching languages preserved its inputs. Changing currency, leaving the Quote Builder, resetting, or reloading cleared them. The tests covered whole TWD, USD cents, zero amounts, insufficient funds even with full payment, same-day transaction order, maximum amounts, blank required fields, and dates beyond the limit. See the [web README](../web/README.md) for instructions.

## Limits and Open Questions

The prototype has yet to be tested with participants. All scenarios and amounts are fictional, with no evidence of market rates, payment reliability, or learning gains. The app has no accounts, payments, tax calculations, contracts, exchange rates, cross-device sync, or backend. It collects no personal information and connects to no paid services. The cash flow check requires only amounts, percentages, and days. The source code is public. The site awaits deployment.

See the [competition research](competition.md) for lesson sources, the demonstration, and the season's submission rules.

## English edition checks (December 14, 2026)

Lint, type checking, all 37 unit tests and the static build passed. With the browser locale set to Traditional Chinese, a fresh Chrome session opened in English at viewport widths of 320 and 1440 pixels. Switching to Traditional Chinese worked at both widths without horizontal overflow. The selected language survived an immediate reload when browser storage was available. When writes were blocked, the session-only notice appeared in both languages and a reload returned to English. The default TXT quote was in English.

At a 390-pixel viewport, Chrome exported the cash flow worksheet after four A choices in the illustration case in English on one A4 page. These checks cover browser output only. Physical printing and participant outcomes remain unverified.
