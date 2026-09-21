# topup-orders Specification

## Purpose

Point-of-sale for a single recarga: operator records who paid, which pack, which supplier, USD cost, Bs FX, and Bs sale price. Fulfillment is a live PTC login; the system stores username only.

## Requirements

### Requirement: Create order snapshots money and customer contact

The system MUST accept WhatsApp (shared `whatsappSchema`), skuId, supplierId, costUsd > 0, fxRateBs > 0, salePriceBs > 0. Trainer nickname, PTC username, payment label, and notes MAY be stored. `costBs` MUST be `round(costUsd × fxRateBs, 2)` using the same helper as KEY USD→Bs. Default status MAY be DELIVERED when omitted.

#### Scenario: Happy-path delivered sale

- GIVEN active SKU 550 coins, active supplier LootBar, settings-like fx 12.50, costUsd 4.20, salePriceBs 70, WhatsApp +591 71200401
- WHEN the operator posts the order as DELIVERED
- THEN a TopUpOrder MUST exist with those fields
- AND costBs MUST be 52.50
- AND a Sale MUST exist with totalCost 52.50, totalRevenue 70, profit 17.50, unique claimId
- AND Sale.productId MUST be the SKU’s Product

#### Scenario: FX snapshot stays on the order

- GIVEN the order stored fxRateBs 12.50
- WHEN AppSettings usdBolivianoRate later changes to 13.00
- THEN that order’s fxRateBs and costBs MUST remain 12.50 and 52.50

---

### Requirement: PTC password must never be stored

The system MUST NOT accept, validate, encrypt, or persist a PTC password. Only optional `ptcUsername` is allowed. API schemas, Prisma, and UI MUST NOT include a password field for Top-Ups.

#### Scenario: Username without password

- GIVEN an order with ptcUsername `trainer.one`
- WHEN persisted
- THEN ptcUsername MUST be stored
- AND no password column or payload key MUST exist

#### Scenario: Password in body ignored/rejected

- GIVEN a create-order JSON that also includes `password` or `ptcPassword`
- WHEN validated
- THEN the extra key MUST NOT be persisted (Zod strip / reject)

---

### Requirement: Orders list is server-paginated and searchable

`GET /topups/orders` MUST support `page` (default 1), `pageSize` (default 12, max 50), optional `status`, optional `q`. `q` MUST match WhatsApp, trainer nickname, PTC username, SKU name, or supplier name (case-insensitive contains). Results MUST be newest first.

#### Scenario: Search by WhatsApp

- GIVEN an order for +591 75113570
- WHEN list is queried with q=75113570
- THEN that order MUST appear
- AND unrelated WhatsApps MUST not

#### Scenario: Page size cap

- GIVEN pageSize 99
- WHEN the query is validated
- THEN the request MUST be rejected or clamped to max 50 (schema max)

---

### Requirement: Failed fulfillment must not book cash

If status is FAILED (delivery did not happen / money should not count), the system MUST NOT create a `Sale` that increases Finanzas facturación or COGS. A delivered (or otherwise collected-cash) order MUST create exactly one Sale.

**(As-built 2026-09-21 still creates Sale for every status — this requirement is the locked contract; tasks 5.1 closes the gap.)**

#### Scenario: FAILED creates no Sale

- GIVEN active catalog and a create payload with status FAILED
- WHEN the operator submits
- THEN either the order is stored without a Sale, or the create is rejected
- AND GET finance/summary for that month MUST NOT include that revenue

#### Scenario: DELIVERED creates one Sale

- GIVEN the happy-path payload with status DELIVERED
- WHEN create succeeds
- THEN exactly one Sale MUST exist for that order
- AND TopUpOrder.saleId MUST point at it
