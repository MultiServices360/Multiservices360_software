# Proposal: Top-Ups Pokémon GO

## Intent

Operators sell Pokémon GO recargas (PokéCoins, battle pass, storage, item bag, event tickets) using regional marketplaces or a self-operated Web Store account. Today that lives in chat notes. Add an in-app POS: catalog of packs, supplier offers in USD, pick cheapest, charge the customer in Bs, snapshot FX + COGS into the existing `Sale` ledger so Finanzas sees the month without a second cash path.

## Scope

### In Scope
- SKU catalog (kinds + base/bonus units + optional official USD hint)
- Suppliers: `MARKETPLACE` vs `SELF_OPERATED` (region code optional)
- Offers: unique (supplier, SKU) cost in USD; inactive without delete
- Orders: WhatsApp, optional trainer nick + PTC **username**, cost USD, FX, sale price Bs
- Comparison: cheapest USD per SKU, cost/unit, cost Bs at current FX
- Seed suggested LootBar / GamesGo / Eldorado / Propio + starter packs
- `ProductCategory.TOPUP`; each SKU owns a `Product`; each order owns one `Sale`
- Admin UI `/app/topups/*` (orders, nueva venta, comparar, catálogo, proveedores, ofertas)

### Out of Scope
- Storing PTC **password** (login is live; password never in DB)
- Warehouse / remaining-coin stock (order = buy + deliver)
- Marketplace HTTP scraping or auto-price sync
- Auto WhatsApp send / courses CMS / streaming
- Changing PGSharp KEY or CashPeriod formulas
- PATCH order status after create (follow-up; see tasks Phase 5)

## Capabilities

### New Capabilities
- `topup-catalog`: suppliers, SKUs, offers, seed
- `topup-orders`: POS create + paginated list; PTC username only
- `topup-comparison`: cheapest offer per SKU at current FX

### Modified Capabilities
- `topup-finance`: `Sale` from Top-Up orders rolls into `GET /finance/summary`; `FINANCE_PLATFORMS.TOPUP` for expenses

## Approach (chosen — locked 2026-09-20)

**No stock.** Operator buys the pack at the chosen supplier, logs into the customer PTC account, delivers, records the pedido.

```
SKU (100 coins + bonus)
  → Offers: LootBar $x / GamesGo $y / Propio $z
  → POS preselects cheapest USD
  → costBs = round(costUsd × usdBolivianoRate, 2)  // same as KEY
  → operator sets salePriceBs
  → Sale snapshot (COGS + revenue + profit) + TopUpOrder
```

**Why not inventory?** Coins are not sitting on a shelf. Holding leftover units would lie about cash.

**Why FX snapshot on the order?** AppSettings rate can move tomorrow; the month of caja must keep the rate used at sell time.

**Self-operated** is a supplier kind, not a second module. Same offer/order tables.

## Domain model deltas

| Change | Detail |
|--------|--------|
| `ProductCategory.TOPUP` | Additive enum value |
| `TopUpSupplier` | name, kind, regionCode, isActive |
| `TopUpSku` | 1:1 `Product`, kind, base/bonus units, officialUsdHint |
| `TopUpOffer` | unique supplier+sku, costUsd |
| `TopUpOrder` | unique saleId; WhatsApp; optional nick/PTC user; money snapshots; status |
| `Sale.topUpOrder` | optional 1:1 |
| `User.topUpOrdersSold` | who recorded the pedido |

## Acceptance scenarios (operator)

1. **Cheapest pack** — 550 coins: LootBar $4.20, GamesGo $4.55 → POS and Comparar mark LootBar; cost Bs uses settings FX.
2. **Self-operated** — supplier Propio / `SELF_OPERATED` / region ID; order uses that offer.
3. **Login top-up** — PTC username stored; password field MUST NOT exist on API or DB.
4. **Finanzas** — delivered order appears in that month’s facturación/COGS/profit via `Sale`.
5. **Inactive catalog** — inactive SKU or supplier MUST NOT be sold.
6. **Seed** — POST seed is idempotent by name; does not duplicate.

## Non-goals

Password vault · stock counts · scraping · auto WhatsApp · courses · streaming · finance formula rewrite.

## Affected Areas

| Area | Impact |
|------|--------|
| `packages/database` Prisma + migration | New |
| `packages/shared` Zod + cost utils | New |
| `apps/api/.../topup` | New module |
| `apps/web/.../topup` | New feature |
| Finance summary | Unchanged query; new Sale rows |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| FAILED order books revenue | High (as-built) | Spec: Sale only when cash moved; Phase 5 fix |
| Operator types FX wrong | Med | Prefill from AppSettings; still editable |
| Duplicate seed | Low | Skip existing names |
| Password accidentally stored | Low | No column, no Zod field, no UI |

## Rollback Plan

Hide `/app/topups` nav. Do **not** drop tables (production data). Stop creating orders. Existing `Sale` rows stay (immutable ledger). Reverse migration only if zero Top-Up sales exist.

## Dependencies

- AppSettings `usdBolivianoRate`
- Existing `Sale` + `Product` + finance summary
- Auth JWT + ADMIN/OPERATOR (same as PGSharp)

## Success Criteria

- [x] Catalog CRUD + seed without duplicates
- [x] POS creates order + Sale snapshot (costBs / salePriceBs / profit)
- [x] Compare marks cheapest USD and shows cost/unit
- [x] No PTC password anywhere
- [x] Inactive SKU/supplier cannot sell
- [ ] FAILED (or unpaid) MUST NOT inflate Finanzas — **gap**, tasks 5.1
- [ ] POS/compare show Bs with 2 decimals — **gap**, tasks 5.3

## Decisions locked (operator 2026-09-20)

| Topic | Decision |
|-------|----------|
| Fulfillment | PTC login top-up; username optional; **never password** |
| Stock | None. Pedido = buy + deliver |
| Self-operate | Supplier kind `SELF_OPERATED` |
| SKU kinds | POKECOINS, BATTLE_PASS, POKEMON_STORAGE, ITEM_BAG, EVENT_TICKET, OTHER |
| Money | cost USD on offer; FX from settings; costBs = KEY rounding; sale price Bs typed |
| Compare | Cheapest = lowest costUsd among active offers of active suppliers |
| Finance | No new summary endpoint; all Sales count |
| Courses / streaming | Out of this change |

## Status

Proposal locked from operator answers. Specs + design describe **intended** cash rules. Implementation on `feature/topup-pokemon-go` matches except Phase 5 gaps in `tasks.md`.
