# topup-catalog Specification

## Purpose

Operator-maintained catalog of Pokémon GO recarga SKUs, suppliers (marketplace or self-operated), and USD offers. No warehouse quantities.

## Requirements

### Requirement: SKU is a sellable pack linked to Product

The system MUST persist each SKU with a kind (`POKECOINS`, `BATTLE_PASS`, `POKEMON_STORAGE`, `ITEM_BAG`, `EVENT_TICKET`, `OTHER`), a display name, `baseUnits` ≥ 1, `bonusUnits` ≥ 0, and optional `officialUsdHint`. Creating a SKU MUST also create a `Product` with `category = TOPUP` and `platform = pokemon-go`. The SKU-to-Product link MUST be 1:1.

#### Scenario: Create 550 PokéCoins pack

- GIVEN an authenticated ADMIN or OPERATOR
- WHEN they create a SKU named “550 PokéMonedas” with kind POKECOINS, baseUnits 550, bonusUnits 0, officialUsdHint 4.99
- THEN a TopUpSku MUST exist with those values
- AND a Product MUST exist with category TOPUP linked uniquely to that SKU

#### Scenario: Bonus units allowed

- GIVEN a marketplace pack of 1200 coins + 100 bonus
- WHEN the SKU is saved with baseUnits 1200 and bonusUnits 100
- THEN total units for cost/unit math MUST be 1300

---

### Requirement: Supplier is marketplace or self-operated

The system MUST store suppliers with `kind` MARKETPLACE or SELF_OPERATED. `regionCode` and notes MAY be set (e.g. ID for a self-operated Web Store). Soft-deactivate via `isActive`; hard delete MUST NOT be required for this change.

#### Scenario: Self-operated Propio

- GIVEN seed or create with name Propio, kind SELF_OPERATED, regionCode ID
- WHEN the supplier is listed
- THEN kind MUST be SELF_OPERATED
- AND it MUST be usable as the supplier on an offer

#### Scenario: Marketplace LootBar

- GIVEN create name LootBar, kind MARKETPLACE
- WHEN listed
- THEN kind MUST be MARKETPLACE

---

### Requirement: Offer unique per supplier and SKU

The system MUST allow one active or inactive offer per (supplierId, skuId) with `costUsd` > 0. A second create for the same pair MUST be rejected. Operators MUST update cost or `isActive` on the existing row instead of duplicating.

#### Scenario: Duplicate offer rejected

- GIVEN an offer LootBar × 550 coins at $4.20
- WHEN a second offer for the same pair is posted
- THEN the system MUST reject with conflict
- AND only one offer row MUST remain

#### Scenario: Update cost in place

- GIVEN that offer
- WHEN costUsd is patched to 4.05
- THEN the same offer id MUST now show 4.05

---

### Requirement: Suggested catalog seed is idempotent

`POST /topups/catalog/seed` MUST create suggested suppliers (LootBar, GamesGo, Eldorado, Propio) and starter SKUs when missing. A second call MUST NOT duplicate rows with the same name. Existing operator-edited costs MUST NOT be overwritten by seed (seed does not insert offers).

#### Scenario: Seed twice

- GIVEN an empty catalog
- WHEN seed runs, then seed runs again
- THEN supplier and SKU counts MUST not increase on the second run

---

### Requirement: Inactive catalog cannot be sold

The system MUST reject creating an order if the SKU or the supplier is inactive. Inactive offers MUST NOT appear as selectable cheapest options in comparison.

#### Scenario: Inactive SKU blocked at POS

- GIVEN SKU 550 coins with isActive false
- WHEN POST /topups/orders uses that skuId
- THEN the system MUST reject
- AND no Sale MUST be created
