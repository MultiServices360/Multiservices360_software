# platform-orders Specification

## Purpose

Record one paid delivery: who paid, which SKU, which supplier, and the supplier receipt. The receipt number is what support asks for when the account fails.

## Requirements

### Requirement: Supplier transaction number is the claim code

The system MUST require `supplierTransactionRef` (trimmed, length 1–120). It MUST be unique across orders. The API MUST return it on get and list. The UI MUST offer a copy action on that value only. `Sale.claimId` MUST remain an internal id and MUST NOT equal a requirement to match the supplier number.

`transactionSource` MUST be `SUPPLIER` when the string is the supplier receipt number, and `PERSONAL` when the operator has no receipt number. A personal code MUST still be unique and copyable. The sale form MAY generate one (`MS-YYYYMMDD-PRODUCT-XXXX`) and the operator MAY edit it before save.

#### Scenario: No supplier number

- GIVEN a Gemini sale with no supplier receipt
- WHEN the operator saves transactionSource PERSONAL and ref `MS-20261006-GEMINI-K7P2`
- THEN that string MUST be the copyable claim code
- AND the order MUST record source PERSONAL
- AND Sale.claimId MUST remain a different internal id

#### Scenario: Copyable receipt

- GIVEN txn `38049-1759512535-1-1`
- WHEN the order is saved
- THEN that string MUST be stored exactly (after trim)
- AND GET MUST return it
- AND a second order with the same ref MUST be rejected

#### Scenario: claimId is separate

- GIVEN a saved order
- WHEN the Sale is read
- THEN Sale.claimId MUST be present and unique
- AND it MUST NOT be the only stored copy of the supplier number

### Requirement: Create snapshots money and duration

The system MUST accept skuId, supplierId, supplierTransactionRef, startsAt (date), durationDays (integer ≥ 1, default 30 when omitted), costBs > 0, salePriceBs > 0. It MUST accept either customerId or WhatsApp (`whatsappSchema`), and MAY accept notes. Inactive SKU or supplier MUST be rejected. costBs and salePriceBs MUST be stored on the order and copied onto the Sale (`totalCost`, `totalRevenue`, `profit = revenue − cost`).

#### Scenario: Default 30 days

- GIVEN a SKU whose defaultDurationDays is 30
- WHEN durationDays is omitted
- THEN the order MUST store 30

#### Scenario: Quarterly plan

- GIVEN durationDays 90
- WHEN the order is saved
- THEN durationDays MUST be 90
- AND the bar denominator MUST be 90

#### Scenario: WhatsApp without a customer row

- GIVEN WhatsApp +591 71200401 and no customerId
- WHEN the order is saved
- THEN the order MUST persist that WhatsApp
- AND Sale.customerId MAY be null

### Requirement: List is server-paginated and searchable by the claim number

`GET /platforms/orders` MUST support `page` (default 1), `pageSize` (default 12, max 50), optional `family` or `menu` (`streaming` | `tools`), optional `status`, optional `q`. `q` MUST match supplier transaction number, WhatsApp, customer name, SKU name, or supplier name (case-insensitive contains). Results MUST be newest first.

#### Scenario: Find the Netflix claim

- GIVEN an order whose ref contains `1759512535`
- WHEN q=1759512535
- THEN that order MUST appear
- AND orders with other refs MUST not

### Requirement: No secrets on the order

The system MUST NOT accept or persist passwords, cookies, or mailbox credentials for the sold account.

#### Scenario: Password key stripped

- GIVEN a body that also includes `password` or `accountPassword`
- WHEN validated
- THEN that key MUST NOT be persisted
