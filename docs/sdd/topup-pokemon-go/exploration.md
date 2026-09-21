# Exploration: Top-Ups Pokémon GO

## Current State

Before this change, MultiServices360 sold PGSharp KEY slots only. Operators bought Pokémon GO packs (LootBar, GamesGo, Eldorado, or a self-operated Web Store account in a cheap region) outside the app and tracked cost/sale in notes. `ProductCategory` had `GAMING` only. `GET /finance/summary` already aggregates **all** `Sale` rows, so a Top-Up sale that writes `Sale` appears in cashflow with no finance-module rewrite.

As of 2026-09-21 the feature is implemented on `feature/topup-pokemon-go` (uncommitted at documentation time): hexagonal `TopUpModule`, additive Prisma models, Zod in `@ms360/shared`, admin UI under `/app/topups`.

## Affected Areas

- `packages/database/prisma/schema.prisma` — `ProductCategory.TOPUP`, supplier/SKU/offer/order models
- `packages/database/prisma/migrations/20260921040000_add_topup_pokemon_go/` — additive SQL (applied via `migrate deploy`)
- `packages/shared` — constants, `topup-cost` utils, Zod schemas, `FINANCE_PLATFORMS.TOPUP`
- `apps/api/src/modules/topup/` — Nest hexagonal module
- `apps/api/src/app.module.ts` — wires `TopUpModule`
- `apps/web/src/features/topup/` — POS + catalogs
- `apps/web/src/app/routes.tsx`, `admin-shell.tsx`, `admin-topbar.tsx` — nav

## Approaches

1. **POS + catalog + comparison (chosen)** — SKUs, suppliers, per-SKU offers, orders that snapshot USD/FX/Bs into `Sale`. Compare view marks cheapest USD.
   - Pros: matches operator workflow (pick pack → pick cheapest source → charge Bs → login-deliver). Finanzas free.
   - Cons: more tables than a single “venta suelta”; catalog CRUD to maintain.
   - Effort: High

2. **Sale-only notes** — operators type SKU name + cost in a generic sale form.
   - Pros: tiny.
   - Cons: no compare, no FX snapshot, no PTC username, no seed catalog. Rejected.

3. **Stock warehouse** — buy packs into inventory, sell units later.
   - Pros: inventory accounting.
   - Cons: operator does not hold coin stock; each order is buy-then-login. Rejected.

4. **Marketplace APIs** — scrape/live-fetch LootBar prices.
   - Pros: auto compare.
   - Cons: brittle, ToS, out of slice. Offers stay operator-entered. Deferred.

## Recommendation

Approach 1. Same hexagonal + Zod + listing patterns as Staff/PGSharp. Reverse-write this SDD so later work (status PATCH, comparison SRP) has a contract.

## Risks

- `FAILED` orders still create `Sale` → Finanzas counts revenue that never happened.
- UI `formatBs` (0 decimals) hides cents that `computeTopUpCostBs` actually stores.
- Comparison cheapest-flag computed in Prisma repository, not a use-case/util.
- PTC password must never be persisted (current schema has `ptcUsername` only).
- Prisma Cloud advisory locks: use `migrate deploy`, not `migrate dev`, on pooled host.

## Review findings (urgency, not a score)

See [README.md](./README.md) for Alto/Medio/Bajo in plain language.

| Urgency | Finding | Where |
|---------|---------|-------|
| Alto | `FAILED` still writes `Sale` | `prisma-topup.repository.ts` `createOrder` |
| Alto | Cheapest / costBs in repository | `getComparison` |
| Alto | `formatBs` 0 decimals on POS/compare | `new-order-page.tsx`, `compare-page.tsx` |
| Medio | `$transaction` not `TransactionManager` | createOrder / seed |
| Medio | Catalog lists client-filter only | sku/supplier/offer list pages |
| Medio | Native `<select>` without `inputBaseClass` | forms |
| Bajo | emerald/amber vs tokens | `order-views.tsx` (Staff has the same debt) |
| Bajo | `formatUsd` duplicated | three pages |

## Ready for Proposal

Yes. Business rules were locked with the operator (PTC login, no password, no warehouse, FX from settings, `SELF_OPERATED`, Finanzas via `Sale`). Specs must record intended cash rules (`Sale` only when money actually moved) even if the first code path still snapshots every status.
