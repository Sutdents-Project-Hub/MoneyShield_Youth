# Student Project Profile

## Project Details

| Field | Value |
|---|---|
| Project name | MoneyShield Youth |
| Repository name | `MoneyShield_Youth` |
| Project slug | `moneyshield-youth` |
| Local Docker Compose project | `moneyshield_youth` |
| Stage | `competition` |
| Competition status | Registered for NFTE WSI 2026–2027. Finalist status and scores are unavailable. |
| Product type | `web` |
| Bootstrap mode | `scaffold` |
| Deployment | `none` |
| Team collaboration | `true` |
| Technology policy | Use the company baseline wherever the project specifies no technology. |
| Structure exception | None. The project uses the standard component root layout. |

## Purpose

Help first-time freelancers practice cash flow decisions about quotes, deposits, and when to collect the final payment.

## Component

The web frontend uses `path=web`, `kind=web`, `framework=Next.js`, `package_manager=pnpm`, and `technology_source=specified`. Its quality checks are lint, typecheck, test, and build.

## Features

- Freelance case simulations.
- Client budget and cash targets, next month's budget, savings, and a comparison of discounted early payment with full payment later. Includes a bilingual printable worksheet.
- TWD and USD Quote Builder with a Pre-project Cash Flow Check.

## Project Constraints

- Progress stays in the current browser. The project collects no personal information and connects to no paid services.

## Design Considerations

- Fictional cases distinguish money already received, money still owed, and cash shortfalls. Next month's budget and the Pre-project Cash Flow Check are temporary calculations. The cash flow check accepts custom terms without requiring client information.

## Assumptions

- The interface is available in Traditional Chinese and English.

## Open Questions

- How to run a classroom pilot and whether the exercise improves learning remain open. See the [competition research](competition.md).

## Implementation as of December 13, 2026

The local Next.js static prototype passed its quality checks. The `scaffold` bootstrap setting records how the project started. The prototype can demonstrate all three scenarios, path comparison, both languages, quoting, the Pre-project Cash Flow Check, and exports. Progress stays in the current browser. Participant testing and site deployment remain pending. See [Project Scope and Verification](project-overview.md).
