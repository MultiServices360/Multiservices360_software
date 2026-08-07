# Design: PGSharp Renewals

## Context

Phase 1+2 ships create/list/get accounts, Serializable slot assign → `Sale`, and metrics with a **7-day** expiring window. Dual identity (`accountId` unique, `pgsharpKey` non-unique), no `claimId`, no renew/migrate/board. Operators track renewals in notes → WhatsApp; partial renew mistakenly extending the same KEY would leave non-payers with access. This design implements locked proposal `docs/sdd/pgsharp-renewals/proposal.md` and specs under `docs/sdd/pgsharp-renewals/specs/`.

## Goals

- KEY-centric renewals board (expiring **4d** / expired / active) + empty-slot warnings
- Full renew same KEY (`RenewGamingKeyUseCase`) vs partial migrate to **new** KEY (`MigratePayersToNewKeyUseCase`) without extending old KEY
- Unique never-reuse `Sale.claimId`; lookup by KEY or claimId; copyable Spanish WhatsApp template
- Margin in Bs on KEY responses: `sum(occupied pricePaid) − costPrice`
- Align identity: `pgsharpKey` `@unique`, `accountId = pgsharpKey` on create (keep column)

## Non-Goals

- Auto-send WhatsApp · Expense ledger · FX · TopUp/streaming · Deprecating `accountId` column this change · Changing SHARED_EXPIRY (end date stays KEY-level)

## Architecture

Follow existing Nest layered module: Controller → UseCase → `GamingAccountRepository` → `PrismaGamingAccountRepository` + `FieldEncryptionService`. Zod DTOs live in `@ms360/shared`. Web feature under `apps/web/src/features/pgsharp/`.

```
UI Board / Detail / Lookup
        │
        ▼
PgsharpController  (/gaming/…)
        │
   ┌────┼────────────────┬──────────────────┐
   ▼    ▼                ▼                  ▼
List  RenewGamingKey  MigratePayersToNewKey  Lookup
Renewals UseCase      UseCase                UseCase
   │    │                │                  │
   └────┴── GamingAccountRepository ────────┘
                    │
         Prisma + Serializable tx (assign/migrate)
```

### Architecture decisions (LOCKED)

| Decision | Options | Choice | Rationale |
|----------|---------|--------|-----------|
| KEY uniqueness | unique `pgsharpKey` vs keep dual | `@unique` on `pgsharpKey`; create sets `accountId = pgsharpKey`; keep `accountId` column | Spec identity; avoid breaking FK/API that still expose `accountId` |
| claimId generation | cuid / nanoid / uuid | `randomUUID()` stored in `Sale.claimId` `@unique` | Matches existing id style; no new dependency; never reuse |
| Expiring window | 7 vs 4 | Constant `EXPIRING_SOON_DAYS = 4` in `@ms360/shared` | Locked proposal; metrics + board share one source |
| Calendar month | date-fns vs custom | Pure `addCalendarMonth(date)` in `@ms360/shared` (same DOM, clamp EOM) | Shared by API suggest + web preview; no date lib today |
| Full renew sales | always / never / optional | New Sales+claimIds **only if** `redeliver: true` | Proposal: re-delivery optional |
| Partial renew | extend old vs new KEY | `MigratePayersToNewKeyUseCase` only; old `accountEndDate` unchanged | Non-payers must lose access at original end |
| Migrate history | leave ACTIVE vs close | Close moved slots’ ACTIVE history → `CANCELLED`; free old devices → `AVAILABLE` | Clear audit; SubscriptionStatus already has CANCELLED |
| Margin | API field vs client | Compute in `GamingResponseMapper` | Single source for board + detail; soft underfunded warn in UI |
| WhatsApp template | API vs client | Pure fn in `@ms360/shared` (Spanish) | Copy-only; web + future reuse; no send |
| Board filter | path segments vs query | `GET /gaming/renewals?status=expiring\|expired\|active` | Matches locked contract |
| Lookup | combined q | `GET /gaming/lookup?q=` matches `pgsharpKey` OR `claimId` (prefix/exact) | Spec complaints flow |

## Data model

### Prisma deltas (`packages/database/prisma/schema.prisma`)

```prisma
model GamingAccount {
  // …
  accountId  String @unique @map("account_id")   // kept; synced = pgsharpKey
  pgsharpKey String @unique @map("pgsharp_key")  // WAS non-unique
  // …
  @@index([accountEndDate])
  @@index([email])
  @@index([pgsharpKey])
}

model Sale {
  // …
  claimId String @unique @map("claim_id")
  // …
  @@index([claimId])
}
```

### Shared constants / helpers

- `EXPIRING_SOON_DAYS = 4`
- `addCalendarMonth(d: Date): Date` — next month same day-of-month; if day missing, last day of target month (preserve time-of-day or normalize to date-only UTC consistently with existing coerce dates)
- `buildPgsharpWhatsAppTemplate(input): string` — Spanish copy

### Domain entity / mapper

- `GamingAccount.availableSlots()` already exists — expose `hasEmptySlots: availableSlots > 0` and margin `{ costPrice, revenue, profit, underfunded }` on account HTTP responses via mapper:
  - `revenue = sum(devices where OCCUPIED && pricePaid != null)`
  - `profit = revenue − costPrice`
  - `underfunded = revenue < costPrice`

## API endpoints

All under `@Controller('gaming')`, `JwtAuthGuard` + `RolesGuard`, roles ADMIN|OPERATOR (same as today). Zod query/body via `ZodValidationPipe`.

| Method | Path | Use case | Notes |
|--------|------|----------|-------|
| GET | `/gaming/renewals?status=` | `ListRenewalsBoardUseCase` | `status`: `expiring` \| `expired` \| `active`; each row = KEY + devices + margin + empty-slot flag |
| GET | `/gaming/lookup?q=` | `LookupGamingUseCase` | Match `pgsharpKey` or `Sale.claimId`; return KEY + device/sale context |
| POST | `/gaming/accounts/:id/renew` | `RenewGamingKeyUseCase` | Body: `renewingDeviceIds`, optional `accountEndDate`, optional `redeliver` (+ `productId` if redeliver) |
| POST | `/gaming/accounts/:id/migrate` | `MigratePayersToNewKeyUseCase` | Body: payer `deviceIds`, new KEY fields (key, password, dates, cost, maxDevices, email optional default old) |
| POST | `/gaming/accounts` | `CreateGamingAccountUseCase` | **Modify**: uniqueness on KEY; set `accountId = pgsharpKey` |
| POST | `/gaming/devices/:id/assign` | `AssignGamingSlotUseCase` | **Modify**: persist + return `claimId` |
| GET | `/gaming/metrics` | `GetGamingMetricsUseCase` | **Modify**: `getMetrics(EXPIRING_SOON_DAYS)` |

Existing GET accounts / get-by-id keep shape + add margin / `hasEmptySlots` / assign response `claimId`.

## Use cases

### `RenewGamingKeyUseCase` (full renew)

1. Load account by id; collect OCCUPIED devices.
2. Reject if `renewingDeviceIds` is not exactly the set of all OCCUPIED ids (AVAILABLE ignored for the “all renew” check). Domain error → Spanish message directing to migrate path.
3. Suggested end = `addCalendarMonth(account.accountEndDate)`; apply body override if present (must be > start).
4. Update `accountEndDate` only (same `pgsharpKey` / devices / WhatsApps).
5. If `redeliver === true`: for each OCCUPIED device create `Sale` with new `claimId` (snapshots from product + `pricePaid`); return claimIds. Else no new sales.
6. Return mapped account (+ claimIds if any).

### `MigratePayersToNewKeyUseCase` (partial)

1. Load old account; validate each `deviceId` is OCCUPIED on that KEY; at least one payer; reject if set equals **all** occupied (UI should use full renew — optional soft reject).
2. **Do not** mutate old `accountEndDate`.
3. Encrypt password; create new `GamingAccount` with `pgsharpKey` unique, `accountId = pgsharpKey`, `maxDevices` AVAILABLE devices (Serializable tx with steps below).
4. For each payer device on old KEY: mark ACTIVE history `CANCELLED` (`clientEndDate = now`); clear device → `AVAILABLE` (null whatsapp/price/customer).
5. Assign payers onto new KEY devices (first N AVAILABLE): OCCUPIED + history ACTIVE + Sale+`claimId` (always on migrate — customers need new KEY delivery). Reuse customer by WhatsApp.
6. Return `{ oldAccount, newAccount, claimIds }`. Soft “~2 paid” / AVAILABLE warnings are UI-only.

### Board / lookup / create / assign / metrics

- Board: filter by end-date bands using `EXPIRING_SOON_DAYS` (inclusive window matching current metrics pattern: `now ≤ end ≤ now+4d` for expiring; `end < now` expired; else active among `isActive`).
- Lookup: `q` trim; find accounts by `pgsharpKey` contains/equals; OR sale by `claimId` equals then resolve device→account.
- Create: reject duplicate KEY (`GamingAccountAlreadyExistsError`); stop accepting divergent `accountId` — schema: require `pgsharpKey`, derive `accountId`.
- Assign: generate `claimId = randomUUID()` on sale create; include in `AssignSlotResult` + mapper.

## Web UI routes

| Route | Page | Behavior |
|-------|------|----------|
| `/app/pgsharp` | list (existing) | Badge expiring 4d; empty-slot hint |
| `/app/pgsharp/renovaciones` | **new** board | Tabs/sections by `status`; warn AVAILABLE; links to detail |
| `/app/pgsharp/buscar` | **new** lookup | Input `q` → KEY/claim results |
| `/app/pgsharp/nueva` | create | KEY primary; optional hide accountId; defaults ~66 cost |
| `/app/pgsharp/:id` | detail | Margin panel; empty-slot warn; multi-select renewing slots → “Renovar KEY” **or** “Nueva KEY (migrar)”; copy WhatsApp template after assign/migrate/redeliver |

Spanish UI copy only. No auto WhatsApp send.

## File-level change list

| File | Action | Description |
|------|--------|-------------|
| `packages/database/prisma/schema.prisma` | Modify | `pgsharpKey` `@unique`; indexes; `Sale.claimId` `@unique` |
| `packages/database/prisma/migrations/*` | Create | Unique key + claimId + backfill SQL |
| `packages/shared/src/constants/gaming.ts` | Create | `EXPIRING_SOON_DAYS = 4` |
| `packages/shared/src/utils/add-calendar-month.ts` | Create | DOM + EOM clamp helper |
| `packages/shared/src/utils/pgsharp-whatsapp-template.ts` | Create | Spanish template pure fn |
| `packages/shared/src/schemas/gaming/pgsharp.schema.ts` | Modify | Create derives accountId; renew/migrate/lookup/board Zod |
| `packages/shared/src/index.ts` (+ constants/utils) | Modify | Re-exports |
| `apps/api/.../gaming-account.repository.ts` | Modify | New repo methods + claimId on assign |
| `apps/api/.../prisma-gaming-account.repository.ts` | Modify | Implement renew/migrate/board/lookup; unique KEY; claimId |
| `apps/api/.../create-gaming-account.use-case.ts` | Modify | `accountId = pgsharpKey` |
| `apps/api/.../get-gaming-metrics.use-case.ts` | Modify | Pass `EXPIRING_SOON_DAYS` |
| `apps/api/.../renew-gaming-key.use-case.ts` | Create | Full renew |
| `apps/api/.../migrate-payers-to-new-key.use-case.ts` | Create | Partial migrate |
| `apps/api/.../list-renewals-board.use-case.ts` | Create | Board |
| `apps/api/.../lookup-gaming.use-case.ts` | Create | Lookup |
| `apps/api/.../pgsharp.controller.ts` | Modify | New routes |
| `apps/api/.../pgsharp.module.ts` | Modify | Register providers |
| `apps/api/.../gaming.response-mapper.ts` | Modify | Margin, hasEmptySlots, claimId |
| `apps/api/.../pgsharp.errors.ts` | Modify | RenewNotAllOccupied, Migrate validation, duplicate KEY |
| `apps/web/.../pgsharp-api.ts` | Modify | Client methods + types |
| `apps/web/.../pgsharp-routes.tsx` | Modify | Board + lookup routes |
| `apps/web/.../renewals-board-page.tsx` | Create | Board UI |
| `apps/web/.../lookup-page.tsx` | Create | Search UI |
| `apps/web/.../account-detail-page.tsx` | Modify | Renew/migrate/margin/template/warnings |
| `apps/web/.../accounts-list-page.tsx` | Modify | 4d labels, empty-slot |
| `apps/web/.../create-account-page.tsx` | Modify | KEY-centric create |

## Migration plan

1. Add nullable `sales.claim_id`; backfill existing sales with distinct `gen_random_uuid()` (or app script); set NOT NULL + UNIQUE.
2. Deduplicate / backfill `gaming_accounts`: set `account_id = pgsharp_key` where safe; resolve collisions manually before unique index on `pgsharp_key`.
3. Create unique index on `pgsharp_key`; add `account_end_date` + `email` indexes.
4. Deploy API+web together (claimId required on new assigns). Feature routes can ship behind nav link without flag if migration applied first.
5. Rollback: reverse migration; hide renewals nav; assign without reading claimId on old clients.

## Risks

| Risk | Mitigation |
|------|------------|
| Duplicate `pgsharpKey` rows before unique | Pre-migration audit query; block migrate until cleaned |
| Operator picks full renew with partial selection | API hard-rejects; UI only enables Renovar when all occupied selected |
| Migrate leaves orphan OCCUPIED + CANCELLED history inconsistency | Single Serializable transaction |
| Underfunded KEY purchase | Soft `underfunded` warn only — never hard-block |
| claimId backfill collision | UUID uniqueness |

## Testing notes

| Layer | What | Approach |
|-------|------|----------|
| Unit | `addCalendarMonth` (Jan 31→Feb EOM; Mar 15→Apr 15) | Shared package tests |
| Unit | WhatsApp template includes KEY, dates, claimId | Snapshot/string asserts |
| Unit | Mapper margin 66 / 3×22; underfunded | Pure mapper tests |
| Integration | Assign emits unique claimId; renew extends same KEY; migrate creates KEY and leaves old end | Nest + Prisma test DB / Serializable |
| Integration | Board bands with `EXPIRING_SOON_DAYS=4`; lookup by key and claimId | Repo queries |
| Manual E2E | Example KEY empty slot; full 3/3 renew; partial 2/3; copy template | Operator checklist from proposal scenarios |

## Open Questions

None — all design options locked per orchestrator / proposal (2026-08-05).
