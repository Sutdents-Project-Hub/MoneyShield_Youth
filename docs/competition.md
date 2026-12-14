# MoneyShield Youth | NFTE Competition Research and Demo

MoneyShield Youth is registered for the 2026–2027 NFTE World Series of Innovation (WSI) Impact League. Finalist status and judges' scores are unavailable. No pilot with participants has been conducted. The season rules below were checked on December 13, 2026.

The two-page brief explains the problem and the approach on page 1. Page 2 covers the proposed pilot, estimated costs, and an exercise students can try on their own. [Print the PDF](brief.pdf) · [Download the HTML file for offline reading](brief.html)

## Challenge and Audience

The project addresses the [EverBank Smart Hustle Challenge](https://innovation.nfte.com/impact-challenges/everbank-smart-hustle-challenge/). This season focuses on planning and making decisions with irregular income from entrepreneurship, freelancing, and other sources. The challenge connects to Sustainable Development Goal (SDG) 4, Quality Education, especially target 4.7, and asks how to include students without a bank account, a phone, or reliable internet.

A student finishes a first illustration job for a café. The client agrees to pay TWD 4,600 but plans to transfer it the following month. The student has a TWD 3,000 essential expense on day 14. How can two payment schedules with the same fee and the same month-end balance leave the student with different amounts to spend when the bill is due?

The prototype is designed first for 16- to 24-year-olds in Taiwan who are starting to earn irregular income from illustration, video editing, or photography. A design club or career class could lead the exercise. It requires no bank account, credit score, or real financial records. The proposed teaching setting still needs testing. The exercise focuses on payment timing, work costs, and savings. It offers no tax estimates, investment or lending services, or contracts.

## Before You Quote, Which Day Can You Least Afford to Be Short?

In a public interview, a video editor recalled two problems when starting out. Clients kept asking for revisions, and the editor was unfamiliar with negotiating extra fees. After delivery, the final payment was also withheld. The editor was 26 when reflecting on this experience. The exact age at the first freelance job is unverified. Read alongside the experience of a Tainan University of Technology student and a platform's payout rules, this account helps distinguish three situations: work takes longer, money arrives late, or money never arrives. The examples give no rate of late payments or budgeting errors among 16- to 24-year-olds. [Interview with a video editor](https://vocus.cc/article/6563606dfd897800013fb23b)

In **Quote Builder**, set **Direct costs** to 1,150, then expand **Pre-project Cash Flow Check**. Set **Agreed project fee** to 4,600, **Cash available before work** to 2,500, **Extra expense** to 3,000, **Extra expense day** to 14, and **Balance arrival day** to 21. These are fictional amounts in TWD. Set **Deposit to test (%)** to 0 to see the latest safe payment day, then try each option below. The private figures stay out of the quote you share with the client.

| Terms to propose | Collect upfront (TWD) | After the day 14 expense (TWD) | What to discuss |
|---|---:|---:|---|
| No deposit | 0 | 1,650 short | The balance must be available **before** the day 14 expense. Receiving it later the same day still leaves a gap. |
| 35% | 1,610 | 40 short | You are still TWD 40 short of the minimum. |
| 36% | 1,656 | 6 left | This is the first whole percentage that covers the gap, with little cash to spare. |
| 40% | 1,840 | 190 left | Weigh the extra TWD 184 of breathing room against the larger upfront payment the client would make. |

The calculator receives the deposit before paying direct costs. When the balance and extra expense fall on the same day, it assumes the balance arrives first. If the balance arrives after the expense, the minimum upfront payment equals direct costs plus the expense minus available cash, with a floor of zero. Dividing 1,650 by 4,600 gives about 35.87%, rounded up to a whole 36%. If the expense rises to 6,000, even collecting the entire fee upfront leaves a shortfall of 50. A balance paid earlier on day 14 cannot cover a day 0 shortfall. The calculator models one job, one direct cost, and one extra expense. It makes no prediction about whether a client will pay as agreed. [Calculation rules](../web/lib/cash-check.ts)

**Check the arithmetic and students' understanding separately.** A software check compared the lowest cash balance across transactions and the closing balance for 4,500 combinations of inputs: two currencies, five fees, three opening cash amounts, two costs, five expenses, three payment days, and five deposit rates. That exercise verifies arithmetic only. In class, ask students to circle whether they would accept 35%, then ask which date they would still need to confirm with the client at 36%. If most students can draw the same timeline on their own, spend less time teaching the calculation and more time practicing how to ask for an upfront payment.

## What the Exercise Tests

### When Can a Freelancer Actually Use the Money?

A 2025 Art Creator Union campus talk at Tainan University of Technology documented a student's experience with a client who hit a bank transfer limit. Sometimes the student had to follow up or wait until the next month. Clibo's guide describes a different delay. With third-party payment processing, creators still wait for a payout after the report is issued, and holidays can push it back. One source describes a single student's experience. The other describes one service's policy. Neither estimates how often students in Taiwan receive money late. [Art Creator Union campus talk](https://artcreator.tw/?page_id=12174) · [Clibo payout guide](https://clibo.tw/about/transaction)

**Compare early and late payment across every path.** Run `ledger` for all 16 combinations of the four two-choice decisions in each case, then pass `cash` and `due` into `negotiatePayment`. Use a TWD 3,000 expense on day 14 and a TWD 1,000 month-end savings goal for every path. The savings goal is separate from expenses. [Scenario ledger](../web/lib/scenarios.ts) · [Negotiation calculation](../web/lib/budget.ts)

| After the day 14 expense | Illustration | Video editing | Photography | Total |
|---|---:|---:|---:|---:|
| Enough cash even with payment on day 21 | 12 | 7 | 7 | 26 |
| Enough cash only with the early-payment discount | 4 | 9 | 9 | 22 |
| Short under either offer | 0 | 0 | 0 | 0 |

These counts cover all 48 paths, including those that miss one or both practice targets. They measure neither user preferences nor the likelihood of late payment. Try all A choices in Illustration and raise the expense to TWD 6,000. Even early payment leaves a TWD 280 shortfall. Ask students to identify the cost they already paid, explain why it should only be counted once, and revisit the deposit. To test the one-dollar boundary, set the expense to TWD 1,350, the exact opening cash for the following month, then add one dollar. In Chromium, with full payment on day 21, the day 14 balance went from zero to a one-dollar shortfall.

**A before-and-after exercise teachers can use.** Assign all A choices in Video editing before class. After class, assign ABAA so that the only change is the deposit at step two. In both versions, assume full payment on day 21 and a TWD 3,000 expense on day 14. Before seeing the answers, students write down the date, the amount missing, and why. The day 14 shortfalls are TWD 3,850 and TWD 1,250, respectively, because the balance has yet to arrive in either case. Compare those results with Illustration, where taking the same deposit rate leaves TWD 190. Students record the two answers on opposite sides of their own sheet of paper. Count students who decline or leave before finishing separately.

## How Judges Read the Entry

The official rubric covers seven criteria, each scored from 1 to 5. A single question in Part III provides the main evidence for creativity, competitive advantage, and innovation and feasibility, together accounting for **50%**. Judges also check the title and challenge alignment across sections. [Official judging rubric](https://innovation.nfte.com/wp-content/uploads/2026/09/Impact_League_Judges_Rubric_2026_ENG.pdf) · [Competitor Guide, pages 7–10](https://innovation.nfte.com/wp-content/uploads/2026/09/Impact_League_Competitor_Guide_ENG_2026.pdf#page=7) · [Offline entry form](https://innovation.nfte.com/wp-content/uploads/2026/09/Impact_League_Entry_Form_2026_ENG.pdf)

| Criterion | Where judges look and what they assess | What the prototype can show | What still needs work |
|---|---|---|---|
| Creative Idea (25%) | Start of III. How the idea addresses the problem. | Students decide how to handle a job, then carry that path's cash and outstanding payment into next month. Changing only the payment day reveals the midmonth gap. | Walk judges through one decision and show why the same month-end balance can still leave a shortfall. |
| Empathize and Define (20%) | II. A specific user, the root causes, and the consequences. | First-time freelancers must cover costs upfront, and extra work takes more hours. Treating the agreed fee as spendable cash can lead to scheduling expenses too soon. | Overseas gig-work surveys do not measure how often Taiwanese students make that mistake. Avoid generalizing the behavior. |
| Marketing and Competitive Advantage (15%) | Title in I and end of III. Why someone would choose the project. | Young people can make mistakes in a practice job before taking a real one. They can replay the same job, compare terms, and try building their own quote. | The English interface describes the purpose as “Cash Flow for Young Freelancers.” Test whether students can tell what it does from the heading alone and distinguish it from fraud prevention tools. |
| Innovation and Feasibility (10%) | III. Whether the details are credible. | Three cases have four two-choice decisions each, for 3 × 16 = 48 complete paths. With three payment timings, one set of budget inputs yields 144 combinations. | Costs and client responses are fictional. There is no bank integration, support for several partial receipts, or actual payment follow-up. |
| Challenge and SDG Alignment (10%) | I and III. How the skills address the challenge. | Students distinguish received, outstanding, and spendable cash, set aside money for essential expenses, and work out how much may be saved. The bilingual app requires no login and can be projected for a club. | The site needs a device and an initial load. There is no full offline installation. A preprinted A4 worksheet with a fold-away answer key supports hand calculation. |
| Implementation and Sustainability (10%) | IV. Who can help and how the project can continue. | The proposed supporters are schools or education systems. A career center could maintain the materials, student clubs could lead exercises, and both could review formulas and terminology regularly. | There are no partnership commitments, maintenance budgets, or adoption counts. Fictional project fees represent no operating revenue. |
| Reflection and Impact (10%) | V. What the student actually learned and wants to explore next. | Students can calculate early and late payments themselves, record a balance they misjudged, and describe how they changed the design. | Use real experiences in the entry. A follow-up a week later could test whether students recognize the shortfall in a new case. Automated tests measure software behavior only. |

## Evidence and Its Limits

| Source | What it supports | Limits |
|---|---|---|
| [Federal Reserve 2024 SHED, tables 5 and 6](https://www.federalreserve.gov/publications/2025-economic-well-being-of-us-households-in-2024-employment-and-gig-work.htm) | In the 2024 U.S. survey, 26% of respondents ages 18–29 reported gig activities in the preceding month. Separately, among adults of all ages who did gig activities, 49% wanted more consistent pay. | The figures have different denominators. Gig activities include selling items, renting goods or property, and short-term work. Neither figure estimates freelancing or late payment among Taiwanese students, or demand for this product. |
| [UK Office of the Small Business Commissioner, 2025 study](https://www.smallbusinesscommissioner.gov.uk/late-payments-research-2/) | Late payments tie up receivables and cost time to chase. That supports including delays, split payments, and additional work hours in the exercises. | Business research supplies no local rates, working hours, or payment delays for young Taiwanese freelancers. The one hour for arranging a split payment is a practice assumption. |
| [CFPB cash flow budget worksheet](https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_cash_flow_budget_tool_2018-11_ADA.pdf) | Start with the opening balance, add money received and subtract expenses as they happen, then carry the ending balance forward. The prototype uses this concept to check cash on day 14 and at month-end. | The site simplifies the experience to three dates, one outstanding payment, and one expense. It does not reproduce the original material or claim the agency's endorsement. |
| [Taiwan Youth Development Administration community project](https://changemaker.yda.gov.tw/Intern?u=134) | A community project in Taiwan recruited young freelancers and students, suggesting one possible setting for outreach. | One recruitment example cannot establish market demand in Taiwan, and the agency has made no partnership commitment. |

## Related Tools and Examples

- The Wise template helps freelancers create an invoice. MoneyShield Youth lets students try out the consequences of extra work and different payment dates before agreeing on a fee, then export a custom quote. Invoicing, collection, and issuing tax invoices still happen separately. [Wise freelancer invoice template](https://wise.com/us/invoice-templates/freelancer)
- The CFPB toolkit includes a cash flow worksheet. Working by hand allows people to use their full set of financial records. The prototype makes it easy to change one condition in a fictional job and compare the totals immediately. [CFPB toolkit](https://www.consumerfinance.gov/consumer-tools/educator-tools/your-money-your-goals/toolkit/)
- Spreadsheets are well suited to managing real work across many custom jobs. Beginners can use the prototype to understand the fields before writing formulas or entering any client information.
- SheCounts placed first in last season's EverBank Financial Success challenge. The video index offers examples of how previous winners paced a pitch. The current challenge centers on irregular income. This submission follows the current rules and rubric rather than inferring weights from past rankings. [Official 2025–2026 winners announcement](https://innovation.nfte.com/nfte-announces-2025-2026-world-series-of-innovation-impact-league-winners/) · [WSI results and video index](https://innovation.nfte.com/results/)

## Reproducible Demo

All amounts below are fictional New Taiwan dollars. You can reproduce them from the code. [Scenario definitions](../web/lib/scenarios.ts) · [Next-month budget formulas](../web/lib/budget.ts)

1. In a fresh browser session, open **Practice**, select **Illustration**, and choose A four times: **Offer a starter price**, **Invoice the full amount at delivery**, **Include it at the original price**, and **Agree to wait until next month**. The agreed fee is 4,600, and costs paid are 900 + 250 = 1,150. Cash drops from 2,500 at the start to 1,350 at month-end, with 4,600 still unpaid. The agreed net amount of 3,450 divided by 16 hours gives about 215.63 per hour, including money still owed.
2. Select **Try next month’s budget** and set **Day 14 essential expense** to 3,000 and **Month-end savings goal** to 1,000. Predict when cash will run short, then switch between the balance arrival options. Assume no other cash movements. A negative balance is a shortfall, and the exercise adds no automatic borrowing.

| When the balance arrives | After the day 14 expense | Next month's closing balance | Still outstanding | Can save toward goal / Still needed |
|---|---:|---:|---:|---:|
| Day 7 | 2,950 | 2,950 | 0 | 1,000 / 0 |
| Day 21 | 1,650 short | 2,950 | 0 | 1,000 / 0 |
| No payment that month | 1,650 short | 1,650 short | 4,600 | 0 / 1,000 |

3. Answer the comprehension question. Moving the payment from day 7 to day 21 changes the balance on the day of the expense. The identical month-end balance comes too late to pay the bill on day 14. With no payment that month, the amount is still outstanding. The amount available to save is the lower of the month-end surplus and the goal, with a floor of zero.
4. Choose **Try the client negotiation** and select the offer to receive 95% of the balance on day 7. The payment is 4,600 × 95% = 4,370, a reduction of 230. The balance is 2,720 both after the day 14 expense and at month-end. Full payment on day 21 leaves 230 more at month-end and creates a midmonth gap of 1,650. Use **Print cash flow worksheet**, fold away the answers, and write down which terms you would choose and why. The 95% offer is a teaching assumption.
5. Choose **Replay this case** and change only the second decision to **Collect a 40% deposit**. The upfront payment is 1,840. Cash at the end of the original month is 3,190, with 2,760 outstanding. If that balance arrives on day 21 of the following month, 190 remains after the day 14 expense. The 40% deposit is a choice in the exercise rather than a general recommendation. When using **Compare paths**, check that both paths show four completed decisions.
6. Go to **Quote Builder**. Enter a fictional **Project name (optional)** and set **Direct costs** and **Included revision rounds** to zero. Enter 0.29 under **Production hours** and 750 under **Target hourly rate** in TWD to get TWD 218. Switch **Currency** to USD and set the rate to 125.50 to get USD 36.40. The currency switch does not convert amounts. Try the **Before you send** checklist, **Download TXT**, and **Print / PDF**. Use fictional client details. Exports have no contractual effect.

### What Happens If You Choose B Every Time?

Each case has four two-choice decisions. Run all 16 complete paths for each case through `ledger` and `targetGaps` to reproduce the results. Amounts are fictional whole TWD. The targets add constraints for the exercise without assuming the client rejects every quote over budget. [Scenario ledger and target formulas](../web/lib/scenarios.ts)

| Case | Client budget cap | Minimum cash at this month's end | Paths meeting both targets | Amount over budget with all Bs |
|---|---:|---:|---:|---:|
| Illustration | 6,500 | 4,000 | 5 / 16 | 1,350 |
| Video editing | 9,000 | 3,500 | 3 / 16 | 2,600 |
| Photography | 11,500 | 3,800 | 4 / 16 | 2,300 |

In Illustration, AABB produces an agreed fee of 6,250 and month-end cash of 4,475. ABAB produces an agreed fee of 4,600 and month-end cash of 4,570. Both meet both targets, so compare hours worked and the amounts still outstanding. The path counts tell us nothing about how often people would choose them.

The Chromium check used an expense of TWD 3,000 on day 14 and full payment on day 21. After adding a 40% deposit, the Illustration result went from a TWD 1,650 shortfall to TWD 190 left. The Video editing shortfall went from TWD 3,850 to TWD 1,250. Opening cash, price, and costs differ between cases. Learning outcomes still need a pilot.

## Small Classroom Pilot and Evaluation

A career class instructor could use an existing projector and one computer so students can write their own predictions before the two payment schedules are revealed. For 24 students working in pairs, print 12 A4 cash flow worksheets, one per pair. At NT$1 per printed side, the total is NT$12, or NT$0.50 per student. At NT$2 per side, the total is NT$24. Students use their own paper for the before-and-after exercise. Instruction, translation, equipment, site maintenance, and case updates take additional time or resources. These are planning estimates. There have been no purchases or sales. At the handover each semester, rerun calculation tests and check the readability and assumptions of the examples.

- Pair each student's answers to the before-and-after Video editing questions. Count an answer only if the date, shortfall, and reason are all correct. Repeat with a different class only if at least 18 students finish both exercises, at least 80% of those students answer all three parts correctly afterward, and more students answer all three correctly after the lesson than before. This threshold is a project decision about whether to continue. The second exercise adds a deposit and may differ in difficulty, so a higher correct-answer rate does not establish a causal effect. In the next class, try switching the order of the two problems.
- If follow-up is possible, assign a different case one week later and ask students to explain aloud why a higher quote does not guarantee enough cash today. If they still count outstanding payments as current cash, improve the timeline and copy first.
- Evidence to date covers the calculations and operation of the software. Correct answers in the moment, the number of replays, and amounts in the budget do not establish long-term skill gains or higher earnings.

## 2026–2027 Submission Rules (Historical Record)

The first round used an online written entry. The form had five parts, eight questions, and separate fields for team information. [Online entry platform](https://wsi.awardsplatform.com/) · [Official offline entry form](https://innovation.nfte.com/wp-content/uploads/2026/09/Impact_League_Entry_Form_2026_ENG.pdf)

| Part | Entry fields |
|---|---|
| I | 1. Project title. 2. Selected challenge. |
| II | 3. Who has the problem and what is it? 4. What causes it, and what is its impact? |
| III | 5. How does the solution work, address the challenge, and differ from existing approaches? |
| IV | 6. What type of organization could support the project? 7. How would the team secure support and sustain the project? |
| V | 8. What did the student actually learn, and what question would they explore next? |

Under the season rules, first-round images were optional and unscored. The top ten entries per challenge would submit a one-minute pitch video. Next-round judges would review both the original proposal and the video. One proposed image would place day 7 and day 21 payments side by side and label the identical month-end balances, different midmonth balances, and fictional amounts.

### Eligibility and Disclosures for the Season

- Impact League required entrants to be 13–24 years old, with one to four people per team and one entry per team per challenge. A parent or legal guardian had to read and agree on behalf of anyone under 18. Entries had to be original and never previously submitted to WSI. Teams also needed to confirm permission to use materials and consent from anyone appearing on camera. [Participation agreement](https://innovation.nfte.com/participation-agreement/)
- Supported submission languages included English, Spanish, Simplified Chinese, Arabic, and Hindi. The first round was judged on written responses. Judges could see the team name and any optional image. Screenshots used practice data without personal information. [Community Implementation Guide, pages 6–9](https://innovation.nfte.com/wp-content/uploads/2026/09/WSI_Community_Implementation_Guide_ENG_2026.pdf#page=6)
- Page 3 of the Competitor Guide says one account can manage multiple entries. The FAQ on page 11 says each entry needs a different email address. The guide leaves the actual platform behavior unclear. This record does not verify that behavior or the signed-in word limits, attachment sizes, image requirements, or finalist video specifications.
- NFTE requires accurate disclosure of the tools used, their purpose, and the extent of their use. Entries must meet NFTE's student originality requirements. [NFTE AI Usage Guide, page 11](https://innovation.nfte.com/wp-content/uploads/2025/07/NFTE-Artificial-Intelligence-AI-Usage-Guide-1.pdf#page=11)

## How the Next Class Could Maintain the Materials

We propose that the career center keep the examples and print masters. Each semester, the design club would spend 20 minutes proposing a case with a scope change and no real client details. The computing club would spend 30 minutes rebuilding the site and checking the calculations. A teacher would spend 10 minutes spot-checking the 35% and 36% deposit boundary and the privacy of quote exports. Update the materials only after all three checks are complete. If no one can take over, use the checked timelines and pencil-and-paper worksheets and pause distribution of new versions.

If a career class runs two sections of 24 students each in one semester, print 24 sides at NT$1–2 each, or NT$24–48 in total. The suggested funding source is the course's photocopy allowance. Thirty minutes of preparation per section plus a one-hour handover adds up to two hours outside class, excluding instruction. If there is no copying budget, the teacher can put the three dates on the board and students can draw their own timelines. The venue, instructor availability, and school-provided static hosting still need confirmation. There is no sponsorship or commitment to use the materials.

## Student Self-Check

Choose a set of payment terms you would accept. Change the essential expense from TWD 1,350 to TWD 1,351, then try TWD 6,000. Write down a rule you would use based on the results. Switch to Video editing and look for a counterexample. If your rule fails, which term would you renegotiate, and what information would you still need?

Record what you expected, what you observed, which choice you kept or changed as a result, and the next question you want to test. Part V of this season's written entry asks for students' own experiences.
