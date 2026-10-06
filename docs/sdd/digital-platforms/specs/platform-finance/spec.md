# platform-finance Specification

## Purpose

Platform sales use the same book as KEY and Top-Ups. A refund is money that left the bank later, not a deleted sale.

## Requirements

### Requirement: Delivered platform sales are in the monthly summary

A platform order’s Sale MUST be included in `GET /finance/summary` for the month of `soldAt` (set from the order start date, or from “now” if the operator records a sale whose start is that day). `totalRevenue` is the sale price Bs. `totalCost` is the receipt cost Bs. `profit` is revenue minus cost. There is no USD/FX snapshot on this module; the supplier receipt is already in Bs.

#### Scenario: Netflix in October

- GIVEN a platform Sale with totalRevenue 30, totalCost 18, profit 12, soldAt in October 2026
- WHEN October summary is loaded
- THEN facturación MUST include 30
- AND COGS MUST include 18
- AND utilidad bruta MUST include 12

### Requirement: Refund expense reduces net in the confirm month

The refund Expense MUST be included in that month’s expenses. It MUST NOT change the original Sale’s revenue. Net cash for the month MUST fall by the expense amount through the existing expense sum.

#### Scenario: Sale in October, refund in October

- GIVEN the Sale of 30 Bs and a REEMBOLSO expense of 27 Bs in October
- WHEN October summary is loaded
- THEN revenue MUST still include 30
- AND expenses MUST include 27
- AND net MUST be 27 Bs lower than the same month without that expense

#### Scenario: Sale in October, refund in November

- GIVEN the Sale in October and the expense dated in November
- WHEN each month is loaded
- THEN October revenue MUST include 30 and MUST NOT include the 27 expense
- AND November expenses MUST include 27

### Requirement: Category and platform are additive

`REEMBOLSO` MUST be added to `EXPENSE_CATEGORIES`. `streaming` and `herramientas` MUST be added to `FINANCE_PLATFORMS`. Existing categories and platforms MUST keep working. The summary SQL MUST stay “sum sales + sum expenses”.

#### Scenario: PGSharp month still loads

- GIVEN October also has KEY sales and a topup expense
- WHEN the summary is loaded after this module ships
- THEN those rows MUST still be included
- AND no platform filter MUST drop them by default

### Requirement: Do not book a second Sale for the same order

An order MUST reference at most one Sale. Retrying create with the same supplier transaction number MUST NOT insert another Sale.

#### Scenario: Duplicate receipt

- GIVEN txn `38049-1759512535-1-1` already sold
- WHEN create is retried
- THEN the API MUST respond 409
- AND Sale count for that order MUST stay 1
