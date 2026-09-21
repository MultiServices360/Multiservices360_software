# Delta for finance (Top-Up sales)

Baseline: `GET /finance/summary` sums **all** `Sale.totalRevenue` in the month and uses KEY `GamingAccount.costPrice` for KEY COGS. Expenses may tag `FINANCE_PLATFORMS`. Top-Up did not exist.

## ADDED Requirements

### Requirement: Delivered Top-Up sales appear in monthly summary

When a Top-Up order is recorded as collected cash (DELIVERED per locked default), its Sale `totalRevenue`, `totalCost`, and `profit` MUST be included in that calendar month’s finance summary with every other Sale. The finance module MUST NOT require a new aggregate endpoint for Top-Ups.

#### Scenario: September recarga in summary

- GIVEN a DELIVERED Top-Up Sale soldAt in September with revenue 70 Bs and cost 52.50 Bs
- WHEN GET /finance/summary for September is loaded
- THEN facturación MUST include 70
- AND Sale-based totals MUST include that cost/profit (KEY costPrice aggregate remains KEY-only and MUST NOT double-count this recarga as a KEY purchase)

---

### Requirement: Failed Top-Up MUST NOT appear in summary

A FAILED Top-Up MUST NOT contribute revenue or COGS to finance summary.

#### Scenario: Failed login does not inflate caja

- GIVEN an attempted recarga marked FAILED
- WHEN summary for that month is loaded
- THEN that attempt’s salePriceBs MUST NOT be in facturación

(Previously: no Top-Up rows.)

---

### Requirement: Expense platform may be topup

Operators MAY tag expenses with platform `topup` (`FINANCE_PLATFORMS.TOPUP`). This MUST NOT be required to sell recargas (COGS lives on Sale, not Expense).

#### Scenario: Optional marketplace fee expense

- GIVEN an expense amount 10 Bs platform topup
- WHEN expenses for the month are listed
- THEN the row MAY show platform topup
- AND it MUST still subtract from net like other expenses

## MODIFIED Requirements

None — summary formula unchanged; new Sale rows are the only input change.

## REMOVED Requirements

None.
