# topup-comparison Specification

## Purpose

Operators pick the cheapest USD source for a pack (regional marketplace vs self-operated). Comparison is a read model over active offers; it does not change prices.

## Requirements

### Requirement: Cheapest offer is the lowest costUsd

For each active SKU, the system MUST list active offers whose supplier is active, sorted by `costUsd` ascending. Every offer whose `costUsd` equals the minimum MUST have `isCheapest = true`. Others MUST be false. Inactive SKUs, offers, or suppliers MUST be omitted.

#### Scenario: Two marketplaces one winner

- GIVEN SKU 550 coins with LootBar $4.20 and GamesGo $4.55, both active
- WHEN GET /topups/compare (optionally skuId of that SKU)
- THEN LootBar MUST have isCheapest true
- AND GamesGo MUST have isCheapest false

#### Scenario: Inactive offer hidden

- GIVEN Eldorado offer for that SKU with isActive false
- WHEN compare runs
- THEN Eldorado MUST NOT appear in that SKU’s offers

---

### Requirement: Cost per unit uses base plus bonus

`costPerUnitUsd` MUST be `costUsd / (baseUnits + bonusUnits)` when total units > 0. If total units is 0, costPerUnitUsd MUST be null (should not occur for valid SKUs).

#### Scenario: Bonus pack cheaper per coin

- GIVEN SKU base 1200 bonus 100, offer $9.00
- WHEN compare computes per-unit
- THEN costPerUnitUsd MUST be 9 / 1300

---

### Requirement: Compare preview uses current FX, orders do not

Each compared offer MUST include `costBs` using `computeTopUpCostBs(costUsd, current AppSettings usdBolivianoRate)`. This is a preview. Creating an order MUST still send and persist the FX the operator confirmed (prefilled from settings).

#### Scenario: Preview vs snapshot

- GIVEN settings rate 12.00 and offer $1.00
- WHEN compare is loaded
- THEN costBs MUST be 12.00
- AND a later order posted with fxRateBs 12.50 MUST store costBs 12.50 regardless of the compare preview
