# platform-catalog Specification

## Purpose

Define what is sold and who supplies it. Prices on the receipt are captured on the order, not forced from a coin-pack offer.

## Requirements

### Requirement: Family is required and drives the menu

A SKU MUST have exactly one family: `STREAMING`, `AI`, `DESIGN`, `VIDEO`, or `AUTOMATION`. Creating a SKU MUST also create a `Product` with category `PLATFORM` in the same transaction. `screenCount` MAY be set (1 pantalla / 1 perfil). `defaultDurationDays` MUST default to 30 and MUST be an integer ≥ 1.

#### Scenario: Netflix SKU

- GIVEN name “Netflix 1 mes”, family STREAMING, screenCount 1, defaultDurationDays 30
- WHEN the operator creates the SKU
- THEN a Product with category PLATFORM MUST exist
- AND the SKU MUST be listed only on the Streaming menu

#### Scenario: Tool families stay distinct

- GIVEN SKUs ChatGPT (AI), Canva (DESIGN), CapCut (VIDEO), Kilbot (AUTOMATION)
- WHEN Herramientas loads
- THEN each MUST show its own family label
- AND none MUST appear on Streaming

### Requirement: Supplier kind is marketplace or direct

A supplier MUST be `MARKETPLACE` or `SELF_OPERATED`. Both kinds MUST be selectable on the same order form. Inactive suppliers MUST NOT be selectable for a new order.

#### Scenario: Direct buy is the same form

- GIVEN a supplier named “Compra directa” with kind SELF_OPERATED
- WHEN the operator opens a new order
- THEN that supplier MUST be listed
- AND no extra fields MUST be required beyond the marketplace form

### Requirement: Offer is an optional reference cost

An offer MAY store `referenceCostBs` > 0 for one supplier+SKU pair. A second offer for the same pair MUST be rejected. The order MUST NOT require an offer. Editing the offer later MUST NOT change past orders.

#### Scenario: Duplicate offer

- GIVEN GameDeck already has an offer for Netflix 1 mes
- WHEN a second offer is posted for that pair
- THEN the API MUST respond 409

#### Scenario: Sell without an offer

- GIVEN a SKU and supplier with no offer
- WHEN the operator posts an order with cost 18 Bs from the receipt
- THEN the order MUST be created
- AND referenceCostBs MUST stay empty
