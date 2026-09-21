# Tasks: Top-Ups Pokémon GO

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | Already implemented (~2k+). Follow-ups ~80–150 |
| 400-line budget risk | High (original slice) / Low (Phase 5 only) |
| Chained PRs recommended | Yes for first ship; No for Phase 5 alone |
| Suggested split | Original feature one PR (`size:exception`) → Phase 5 small PR |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending |

Decision needed before apply: Yes  
Chained PRs recommended: Yes  
Chain strategy: pending  
400-line budget risk: High

### Suggested Work Units

| Unit | Goal | Likely PR | Notes |
|------|------|-----------|-------|
| 1 | As-built Top-Ups module + this SDD | PR A | Feature branch `feature/topup-pokemon-go` |
| 2 | Cash + display follow-ups (Phase 5) | PR B | After operator confirms PENDING vs Sale |

Phases 1–4 are **done** on the feature branch. Phase 5 is remaining.

## Phase 1: Foundation (done)

- [x] 1.1 Additive Prisma: `ProductCategory.TOPUP`, enums, TopUpSupplier/Sku/Offer/Order, Sale/User relations
- [x] 1.2 Migration `20260921040000_add_topup_pokemon_go` via `migrate deploy`
- [x] 1.3 Shared constants, `topup-cost` utils, Zod schemas, `FINANCE_PLATFORMS.TOPUP`

## Phase 2: API (done)

- [x] 2.1 Hexagonal `apps/api/src/modules/topup` (use cases, port, Prisma repo, controller, mapper)
- [x] 2.2 Wire `TopUpModule` in `app.module.ts`
- [x] 2.3 Create SKU + Product in one transaction; unique offer 409
- [x] 2.4 Create order + Sale snapshot; reject inactive catalog
- [x] 2.5 Compare + idempotent seed

## Phase 3: Web (done)

- [x] 3.1 Feature `apps/web/src/features/topup` API + TanStack hooks
- [x] 3.2 Routes `/app/topups/*`, sidebar, crumb, `TopUpSectionNav`
- [x] 3.3 Orders PageToolbar + grid/list + server pagination
- [x] 3.4 Dedicated forms for SKU / supplier / offer; POS nueva venta
- [x] 3.5 Compare page

## Phase 4: Docs (this change)

- [x] 4.1 Write `docs/sdd/topup-pokemon-go/` (proposal, design, specs, tasks) like pgsharp-renewals

## Phase 5: Follow-ups (not done)

- [ ] 5.1 Do not book `Sale` for FAILED (spec `topup-orders` / `topup-finance`). Confirm PENDING with operator.
- [ ] 5.2 Move cheapest/costBs mapping out of `prisma-topup.repository.ts` `getComparison` into use-case or `@ms360/shared`
- [ ] 5.3 Replace dashboard `formatBs` (0 decimals) on POS/compare with 2-decimal Bs
- [ ] 5.4 Catalog lists: Activo chips; `inputBaseClass` on selects
- [ ] 5.5 Optional: `TransactionManager` for Sale+Order; token badges instead of emerald
- [ ] 5.6 Tests for cost rounding, FAILED-no-Sale, seed idempotent, compare cheapest
- [ ] 5.7 Browser E2E after login: seed → offer → venta → finance month

## Implementation order

Ship Phase 1–4 as the first PR. Do not merge Phase 5 into that PR unless the operator wants FAILED-cash fixed before first sale.
