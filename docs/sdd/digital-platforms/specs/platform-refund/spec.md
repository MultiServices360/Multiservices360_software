# platform-refund Specification

## Purpose

Show how much of a plan is already used and how much to return. Money leaves caja only after the operator confirms.

## Requirements

### Requirement: Inclusive day count

`daysUsed(startsAt, asOf, durationDays)` MUST be the number of calendar dates from `startsAt` through `asOf`, inclusive, in the business timezone (America/La_Paz). If `asOf` is before `startsAt`, days used MUST be 0. The result MUST be capped at `durationDays`.

#### Scenario: Start date is day 1

- GIVEN startsAt 2026-10-01 and duration 30
- WHEN asOf is 2026-10-01
- THEN days used MUST be 1

#### Scenario: Day 3

- GIVEN startsAt 2026-10-01 and duration 30
- WHEN asOf is 2026-10-03
- THEN days used MUST be 3

#### Scenario: After the plan ended

- GIVEN duration 30
- WHEN asOf is on or after the 30th calendar day
- THEN days used MUST be 30

### Requirement: Prorate in bolivianos

`consumedBs` MUST be `round(salePriceBs × daysUsed / durationDays, 2)` using half-up rounding to 2 decimal places. `refundBs` MUST be `round(salePriceBs − consumedBs, 2)`. Both MUST be ≥ 0. The helper MUST live in `@ms360/shared` and MUST be the only implementation used by API and web.

#### Scenario: 30 Bs, 30 days, day 3

- GIVEN salePriceBs 30, durationDays 30, daysUsed 3
- WHEN prorated
- THEN consumedBs MUST be 3.00
- AND refundBs MUST be 27.00

#### Scenario: Uneven split does not drift

- GIVEN salePriceBs 20, durationDays 30, daysUsed 10
- WHEN prorated
- THEN consumedBs MUST be 6.67
- AND refundBs MUST be 13.33
- AND consumedBs + refundBs MUST equal 20.00

### Requirement: Preview does not write

`GET` progress for an ACTIVE order MUST return daysUsed, durationDays, consumedBs, refundBs, and a ratio for the bar. It MUST NOT create an Expense.

#### Scenario: Opening the card

- GIVEN an ACTIVE order
- WHEN the operator views it on day 3
- THEN the bar MUST show 3/30
- AND caja expenses MUST be unchanged

### Requirement: Confirm writes one refund expense

`POST` confirm MUST be allowed only when status is ACTIVE or FAILED and `refundExpenseId` is null. It MUST create an Expense with category `REEMBOLSO`, amount = refundBs at confirm time, `expenseDate` = confirm date, and platform `streaming` when family is STREAMING, otherwise `herramientas`. It MUST set status `REFUNDED`, store `refundExpenseId`, and leave the Sale unchanged. A second call MUST respond 409.

The operator MAY pass `asOf` (default today) so a late registration still prorates the real failure date.

#### Scenario: Confirm day 3

- GIVEN the 30/30 order and asOf on day 3
- WHEN the operator confirms
- THEN exactly one Expense of 27 Bs MUST exist
- AND the order MUST be REFUNDED
- AND Sale.totalRevenue MUST still be 30

#### Scenario: Second confirm

- GIVEN an order already REFUNDED
- WHEN confirm is called again
- THEN the response MUST be 409
- AND no second Expense MUST exist

### Requirement: Failed means the plan stopped, not that cash was voided

Setting status `FAILED` (plan stopped, refund not yet confirmed) MUST keep the Sale. It MUST still allow the refund preview and confirm.

#### Scenario: Mark failed then refund

- GIVEN an ACTIVE order with a Sale
- WHEN status becomes FAILED and the operator later confirms the refund
- THEN the Sale MUST still exist
- AND the expense MUST be created once
