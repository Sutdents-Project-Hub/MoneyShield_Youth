# Architecture and Component Boundaries

## Architecture Principles

- The project uses a single Git repository by default, with `.git/` at the root only.
- Component directories such as `web/`, `app/`, `cms/`, `backend/`, and `worker/` are their own framework roots. Manifests and lockfiles live directly in those directories.
- Avoid wrapping a component in a directory named after the project or framework. Put shared code in `packages/` only once at least two components actually use it.
- The company baseline applies when the project specifies no technology. It includes Node.js 24 LTS, TypeScript, pnpm, Next.js, React Native with Expo, Payload CMS, NestJS, and PostgreSQL.
- If students choose a different stack because of competition requirements, an existing starter, hardware, licensing, or team experience, follow the approved choices in the [Project Profile](project-profile.md).
- The local Docker Compose project is named `moneyshield_youth`.
- The main Compose file sets the top-level `name: moneyshield_youth`. Service names describe their roles. Omit `container_name` by default.

## Approved Component

- `web/` serves the web frontend. Its configuration is `framework=Next.js`, `package_manager=pnpm`, and `technology_source=specified`.

## Directory Structure

The project follows the company's standard component root layout without exceptions.

## Component and Trust Boundaries

- UI visibility provides no authorization. Trusted backend or platform boundaries handle secrets, databases, sensitive external APIs, and high-risk operations.
- Update this document and the Project Profile and obtain approval before adding a component, changing its framework, runtime, or package manager, reassigning responsibilities, or introducing an external service.

## Project Constraints

- Progress stays in the current browser. The project collects no personal information and connects to no paid services.

## Implementation as of December 12, 2026

- The project uses a single Next.js static export from `web/`. The `app/page.tsx` entry point loads the client-side workspace. There is no API, server database, or payment integration.
- `app/practice.tsx` presents decisions and comparisons. `app/quote-tool.tsx` provides quotes and local exports. The scenario ledger, quote calculations, and state recovery live in `lib/scenarios.ts`, `lib/quote.ts`, and `lib/storage.ts`, respectively.
- Treat `localStorage` as untrusted. Users can edit it, and browsers may block it. Recovery checks the data structure, filters history, and remaps comparison indexes. Restored quote inputs are validated separately. If saving fails, the workspace still works in memory, but changes may be lost on reload.
- Downloads use browser Blobs, and PDF export uses the browser print dialog. Content stays on the device. The app requires no environment variables, secrets, Docker, or other components.
- The [web README](../web/README.md) covers formulas, precision, and commands.

## Next Month’s Budget as of December 13, 2026

After all four decisions, `app/budget-practice.tsx` passes the scenario's month-end cash and outstanding balance to `lib/budget.ts`. The calculation adds only payments received that month, subtracts the essential expense once, and separately calculates how much can go toward the savings goal. A negative balance represents a shortfall. Outstanding payments stay out of the cash balance. This exercise uses whole New Taiwan dollars independently of the Quote Builder's currency.

`app/workspace.tsx` keeps the draft and comprehension answer in memory. Switching languages or visiting the Quote Builder and coming back preserves them. Replaying, changing cases, resetting, or reloading clears them. The `moneyshield-youth:v1` schema has no budget fields. Budgets and negotiations stay out of practice history, quotes, and quote exports.

`targetGaps` in `lib/scenarios.ts` computes two separate gaps, how far the agreed fee exceeds the client's budget and how far month-end cash falls below its target. The original `ledger` calculation is independent of these gaps. `negotiatePayment` in `lib/budget.ts` either multiplies the outstanding payment by 95% and rounds to whole dollars or keeps the full amount. It passes the result to `nextMonthBudget`. The customer owes nothing on the waived portion. `app/cash-worksheet.tsx` uses the same formulas to produce a separate print page and omits the worksheet when the expense or savings goal is invalid.

## Pre-project Cash Flow Check as of December 13, 2026

`app/quote-tool.tsx` passes the existing `priceQuote` result to `app/cash-check.tsx` in the quote results. `lib/cash-check.ts` converts amounts to whole TWD or USD cents and sorts transactions by day, using a fixed order for transactions on the same day. It computes cash balances, the minimum deposit, the deposit percentage rounded up to a whole percent when feasible, and the latest safe day to receive the balance. The cash check counts days from the start of work. The client-facing quote counts days from delivery for its payment deadline.

The check keeps its inputs in component memory without adding fields to `Workspace` or `localStorage`. Changing currency, leaving the Quote Builder, resetting, or reloading clears the check. The TXT export uses the original quote and the **Before you send** checklist. Print styles hide the entire cash flow check.
