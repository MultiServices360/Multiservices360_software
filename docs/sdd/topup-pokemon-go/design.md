# Design: Top-Ups Pokémon GO

## Context

PGSharp owns KEY slots and `Sale` via `gamingDeviceId`. Top-Ups must not invent a second ledger. This design implements locked proposal `docs/sdd/topup-pokemon-go/proposal.md`. Reverse-documented from code on `feature/topup-pokemon-go` (2026-09-21).

## Goals

- Catalog (SKU / supplier / offer) + POS order + compare cheapest USD
- Snapshot USD, FX, costBs, salePriceBs on `TopUpOrder` and mirror into `Sale`
- Hexagonal Nest: controller → use case → `TopUpRepository` ← Prisma
- Zod in `@ms360/shared`; Spanish UI; English identifiers

## Non-Goals

Password storage · inventory · scraping · finance formula changes · order-status PATCH (follow-up)

## Architecture

Follow Staff/PGSharp: Controller → UseCase → abstract repo → `PrismaTopUpRepository` on `PostgresqlService`. Web feature `apps/web/src/features/topup/`.

```
UI /app/topups
        │
        ▼
TopUpController  (/topups)
        │
   ┌────┼──────────┬────────────┬──────────┐
   ▼    ▼          ▼            ▼          ▼
List  Create     Compare      Seed      Update
SKU/  Order      UseCase      Catalog   SKU/supplier/offer
…     UseCase
   │
   └── TopUpRepository
              │
     Prisma + $transaction (Sale + TopUpOrder)
              │
         Sale ──→ GET /finance/summary (unchanged)
```

### Architecture decisions (LOCKED)

| Decision | Options | Choice | Rationale |
|----------|---------|--------|-----------|
| Ledger | new TopUpSale vs reuse Sale | Reuse `Sale` 1:1 with `TopUpOrder.saleId` | Finance already sums all Sales |
| Stock | warehouse vs none | None | Operator buys per pedido |
| PTC secret | encrypt password vs omit | Omit; `ptcUsername` optional only | Login is live; never persist password |
| FX | live API vs AppSettings | Snapshot `fxRateBs` from settings (editable) | Same source as KEY USD→Bs |
| costBs | ad-hoc vs KEY helper | `computeTopUpCostBs` → `computeKeyCostBs` | One rounding rule |
| Cheapest | UI-only vs API | API `isCheapest` on compare; POS also sorts offers | POS works offline of compare page |
| Product | one Product per SKU vs shared | SKU creates Product `category=TOPUP` `platform=pokemon-go` | Sale.productId required |
| Roles | ADMIN only vs ADMIN+OPERATOR | ADMIN + OPERATOR | Same as PGSharp sales |
| Delete | hard delete vs isActive | Soft `isActive` on catalog | Production safety |
| Seed | SQL seed vs POST | `POST /topups/catalog/seed` idempotent by name | Operator-triggered; no migrate data |

**Known design debt (as-built, not locked as good):** `getComparison` computes cheapest inside the Prisma repository; `CreateTopUpOrderUseCase` already computes `costBs` correctly in the application layer. Follow-up: move compare math next to `computeTopUpCostBs`. `createOrder` always inserts `Sale` regardless of status — spec forbids that for FAILED; fix in tasks 5.1.

## Data model

```prisma
enum ProductCategory { GAMING TOPUP }
enum TopUpSupplierKind { MARKETPLACE SELF_OPERATED }
enum TopUpSkuKind { POKECOINS BATTLE_PASS POKEMON_STORAGE ITEM_BAG EVENT_TICKET OTHER }
enum TopUpOrderStatus { PENDING DELIVERED FAILED }

model TopUpSupplier { /* name, kind, regionCode?, notes?, isActive */ }
model TopUpSku      { /* productId @unique, kind, name, baseUnits, bonusUnits, officialUsdHint? */ }
model TopUpOffer    { /* supplierId+skuId @@unique, costUsd, isActive */ }
model TopUpOrder    { /* saleId @unique, soldByUserId, whatsapp, ptcUsername?, money snapshots, status */ }
```

Migration `20260921040000_add_topup_pokemon_go` is additive (CREATE TYPE/TABLE + ALTER enum ADD VALUE). Never DROP.

### Shared helpers

- `computeTopUpCostBs(usd, fx)` — 2 decimal Bs
- `computeTopUpCostPerUnit(usd, base, bonus)` — null if total units 0
- `TOPUP_PLATFORM = "pokemon-go"`
- Labels Spanish in `TOPUP_*_LABELS`

## API endpoints

`@Controller('topups')`, `JwtAuthGuard` + `RolesGuard`, ADMIN|OPERATOR. Bodies/queries: `ZodValidationPipe` + `@ms360/shared`.

| Method | Path | Use case |
|--------|------|----------|
| GET/POST | `/topups/suppliers` | list / create |
| PATCH | `/topups/suppliers/:id` | update (incl. isActive) |
| GET/POST | `/topups/skus` | list / create (+ Product) |
| PATCH | `/topups/skus/:id` | update |
| GET/POST | `/topups/offers` | list / create (409 if duplicate pair) |
| PATCH | `/topups/offers/:id` | costUsd / isActive |
| GET | `/topups/orders` | page, pageSize≤50, q, status |
| POST | `/topups/orders` | create order + Sale |
| GET | `/topups/compare?skuId=` | comparison rows |
| POST | `/topups/catalog/seed` | idempotent suggested catalog |

No DELETE. No PATCH order (follow-up).

## Use cases (as-built)

Create SKU: insert Product then TopUpSku in one `$transaction`.  
Create order: reject inactive SKU/supplier; `costBs` from DTO usd×fx in the use case; persist Sale (claimId `randomUUID()`, quantity 1, notes `Top-up {sku} vía {supplier}`) + TopUpOrder.  
Compare: active SKUs; active offers of active suppliers; sort by costUsd; flag min as cheapest; attach costBs at settings FX.  
Seed: skip supplier/SKU names that already exist.

## Web UI routes

| Route | Page |
|-------|------|
| `/app/topups` | orders — PageToolbar, grid/list, server pageSize 12 |
| `/app/topups/nueva` | POS — cheapest offer default, FX from settings |
| `/app/topups/comparar` | comparison cards |
| `/app/topups/skus` · `/nuevo` · `/:id/editar` | catalog list + dedicated forms |
| `/app/topups/proveedores` · … | suppliers |
| `/app/topups/ofertas` · … | offers |

Sidebar: IconCoins, crumb “Top-Ups”. Copy Spanish. `TopUpSectionNav` on every page.

## File-level change list (implemented)

| File | Action |
|------|--------|
| `packages/database/prisma/schema.prisma` | Modify — enums + 4 models + Sale/User relations |
| `packages/database/prisma/migrations/20260921040000_add_topup_pokemon_go/` | Create |
| `packages/shared/src/constants/topup.ts` | Create |
| `packages/shared/src/utils/topup-cost.ts` | Create |
| `packages/shared/src/schemas/topup/topup.schema.ts` | Create |
| `packages/shared/src/constants/finance.ts` | Modify — `FINANCE_PLATFORMS.TOPUP` |
| `apps/api/src/modules/topup/**` | Create — hexagonal module |
| `apps/api/src/app.module.ts` | Modify — import TopUpModule |
| `apps/web/src/features/topup/**` | Create |
| `apps/web/src/app/routes.tsx` | Modify — `topups/*` |
| `apps/web/src/app/layout/admin-shell.tsx` | Modify — nav |
| `apps/web/src/app/layout/admin-topbar.tsx` | Modify — crumb |

## Migration / Rollout

1. `prisma migrate deploy` on Prisma Cloud (do not `migrate dev` on pooled URL — advisory lock).
2. Deploy API + web together.
3. Operator: seed catalog, enter offer USD, then sell.
4. Rollback: hide nav; keep tables.

## Testing notes

| Layer | What | Approach |
|-------|------|----------|
| Unit | `computeTopUpCostBs` / per-unit | shared tests (not yet written) |
| Integration | create order writes Sale; inactive rejected; seed idempotent; compare cheapest | Nest + Prisma (not yet written) |
| Manual E2E | login → `/app/topups` → seed → offer → nueva venta → finance month | Blocked until operator session |

## Open Questions

- [ ] Confirm: PENDING (paid, not yet delivered) — should it write Sale now or on DELIVERED? Proposal default: write Sale on DELIVERED only; PENDING waits. Needs operator OK if they use Pendiente as “already paid”.
- [ ] Offer cost edits after orders exist — historical orders keep their snapshot (already true). No extra work.
