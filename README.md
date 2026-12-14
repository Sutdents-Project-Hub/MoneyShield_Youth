<p align="center">
  <img src="docs/logo.png" width="195" alt="MoneyShield Youth">
</p>

# MoneyShield Youth

**Can you cover your bills before your client pays?**

[Read the two-page brief (PDF)](docs/brief.pdf) · [繁體中文家長導讀](docs/family.zh-TW.md)

Registered for the **NFTE World Series of Innovation 2026–2027 · Impact League**<br>
EverBank Smart Hustle Challenge · SDG 4 Quality Education

## Same month-end balance, different choices on day 14

Imagine finishing an illustration job. After paying project costs, you start the month with NT$1,350 in cash and NT$4,600 still due from your client. A bill for NT$3,000 is due on day 14.

| Client pays | Cash after the day 14 bill | Month-end balance |
| --- | ---: | ---: |
| Day 7 | NT$2,950 left | NT$2,950 |
| Day 21 | **NT$1,650 short** | NT$2,950 |

The exercise assumes no other transactions. The later payment leaves a week-long gap that the month-end balance hides. A 40% deposit would bring in NT$1,840 up front, leaving NT$190 after the bill.

### What can a first-time freelancer try?

- **Quote a job.** Pick illustration, video editing or photography. Set a price, negotiate a deposit, respond to extra work and decide what to do about late payment.
- **Compare decisions.** Change one choice and see how take-home pay, hours and available cash change. Use the quote builder to check how much you need up front.
- **Plan the next month.** Move a payment date or change a savings goal. A printable A4 timeline lets learners work through the same question on paper.

> **For families** · If a client can only pay the balance on day 21, what deposit would you ask for? How would you explain it?

### Does it need a bank account?

All cases are fictional. The tool does not connect to a bank or move money. Progress stays in the current browser. The private cash flow check is neither saved nor included in exported quotes. Use fictional names and figures. This is an educational exercise and does not provide financial, tax or legal advice.

## Explore the project

The working prototype runs locally and has no public deployment. It opens in English on first use and supports Traditional Chinese. The proposed pilot has not yet been conducted.

[Research and pilot design](docs/competition.md) · [Features and verification](docs/project-overview.md) · [Offline brief (download and open in a browser)](docs/brief.html)

<details>
<summary>Run the prototype and check the code</summary>

Use Node.js 24 and pnpm 11.16.0. The Next.js app requires no API keys or environment variables. From the repository root, run

```sh
cd web
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://localhost:4312>. To verify the app, stop the development server and run the following from `web/`. The build writes the static site to `web/out/`.

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

[Web guide](web/README.md) · [Architecture](docs/architecture.md) · [Project profile](docs/project-profile.md) · [Contribution rules](AGENTS.md)

### Teaching references

The exercise draws on the [CFPB cash flow budget worksheet](https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_cash_flow_budget_tool_2018-11_ADA.pdf) and the [EverBank Smart Hustle Challenge](https://innovation.nfte.com/impact-challenges/everbank-smart-hustle-challenge/). It does not reproduce the teaching materials or imply endorsement.
</details>
