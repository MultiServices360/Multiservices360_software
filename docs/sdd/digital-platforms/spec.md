# digital-platforms Specification

## Purpose

Point of sale for streaming and digital tools bought from a supplier (or later bought direct). Cash is a `Sale`. The supplier transaction number is the claim code. A day bar prorates a confirmed refund as an expense.

## Requirements

### Requirement: Two menus, one catalog

The system MUST sell from one catalog and MUST filter by menu. Streaming MUST show only family `STREAMING`. Herramientas MUST show families `AI`, `DESIGN`, `VIDEO`, and `AUTOMATION`, with the family visible on each row.

#### Scenario: Canva is not AI

- GIVEN a Canva SKU with family DESIGN
- WHEN the operator opens Herramientas
- THEN Canva MUST appear under Diseño
- AND it MUST NOT appear under IA or under Streaming

### Requirement: Paid order books one Sale

Creating an order MUST persist cost Bs, sale price Bs, duration, start date, and a unique supplier transaction number, and MUST create exactly one `Sale` linked 1:1. `Sale.claimId` MUST NOT be used as the supplier number.

#### Scenario: Receipt becomes caja

- GIVEN an active Netflix SKU and an active supplier
- WHEN the operator saves txn `38049-1759512535-1-1`, cost 18 Bs, sale 30 Bs, 30 days
- THEN one PlatformOrder and one Sale MUST exist
- AND Sale.totalRevenue MUST be 30
- AND the supplier number MUST be stored and returned for copy

### Requirement: Day bar is inclusive calendar days

Elapsed days MUST count the start date as day 1 and MUST NOT exceed `durationDays`. Consumed Bs MUST be `round(salePriceBs × daysUsed / durationDays, 2)`. Refund due MUST be `round(salePriceBs − consumedBs, 2)`.

#### Scenario: Fail on day 3 of 30

- GIVEN sale 30 Bs and duration 30 starting 2026-10-01
- WHEN the failure date is 2026-10-03
- THEN days used MUST be 3
- AND consumed MUST be 3.00
- AND refund due MUST be 27.00
- AND no Expense MUST exist until confirm

### Requirement: Confirmed refund is an expense

Confirm MUST create one Expense category `REEMBOLSO` for the refund due, MUST set status `REFUNDED`, and MUST NOT delete or reduce the Sale. A second confirm MUST be rejected.

#### Scenario: Bank sees the money leave

- GIVEN the day-3 preview above and an unrefunded order
- WHEN the operator confirms
- THEN an expense of 27 Bs MUST exist
- AND Sale.totalRevenue MUST remain 30
- AND a second confirm MUST fail

### Requirement: Finanzas keeps the same formula

`GET /finance/summary` MUST include platform Sale revenue and COGS in the sale month, and MUST subtract the refund expense in the expense month. The summary query MUST NOT gain a special case beyond existing Sale and Expense sums.
