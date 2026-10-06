# Tasks: Digital platforms

Phases 1–3 are in the working tree. Phase 4 browser proof still needs a logged-in session.

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 1.6k–2.4k across shared, Prisma, API, web |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | PR A shared + Prisma · PR B API · PR C web |
| Delivery strategy | ask-on-risk |
| Chain strategy | stacked on `main` |

Decision needed before apply: Yes
Chained PRs recommended: Yes
400-line budget risk: High

### Suggested work units

| Unit | Goal | Likely PR |
|------|------|-----------|
| 1 | Zod, prorate helper, additive schema, migration | PR A |
| 2 | Nest module, Sale + refund expense | PR B |
| 3 | Two menus, POS, bar, confirm refund | PR C |

## Phase 1: Foundation

- [x] 1.1 Add `ProductCategory.PLATFORM`, platform enums, `PlatformSupplier`, `PlatformSku`, `PlatformOffer`, `PlatformOrder`, Sale relation. No edits to Top-Up models.
- [x] 1.2 Additive migration only (`migrate deploy`). No reset, no drops.
- [x] 1.3 `@ms360/shared`: families, Spanish labels, Zod schemas, `proratePlatformPlan`, `countInclusiveDays` (America/La_Paz).
- [x] 1.4 Add `REEMBOLSO`, `streaming`, and `herramientas` to finance constants without removing existing keys.
- [x] 1.5 Unit tests for the day-3 case (30 Bs → refund 27) and the 6.67 / 13.33 split.

## Phase 2: API

- [x] 2.1 Hexagonal `apps/api/src/modules/platforms` (use cases, port, Prisma repo, controller, mapper).
- [x] 2.2 Register `PlatformModule` in `app.module.ts`. ADMIN and OPERATOR.
- [x] 2.3 Create SKU + Product in one transaction. Duplicate offer → 409.
- [x] 2.4 Create order + Sale in one transaction. Inactive catalog rejected. Duplicate `supplierTransactionRef` → 409. No password field.
- [x] 2.5 List orders: page, pageSize max 50, menu, status, search including the supplier number.
- [x] 2.6 Fail keeps the Sale. Refund creates one Expense and 409s on replay.

## Phase 3: Web

- [x] 3.1 Feature `apps/web/src/features/platforms` API client and TanStack Query hooks.
- [x] 3.2 Routes and sidebar: Streaming and Herramientas.
- [x] 3.3 Order list: toolbar, grid/list, server pagination, family chip on tools.
- [x] 3.4 New-order form. Default duration 30, editable. Customer or WhatsApp.
- [x] 3.5 Day bar, copy supplier transaction number, confirm **Registrar reembolso**.
- [x] 3.6 Catalog screens for SKU, supplier, optional offer.

## Phase 4: Prove caja

- [ ] 4.1 API test: October Sale of 30 and November expense of 27 hit the correct months; Sale revenue stays 30.
- [ ] 4.2 Browser pass on both menus: create, copy txn, bar on day 3, confirm refund, second confirm blocked, Streaming does not list Canva.

## Explicitly not in these tasks

Customer portal · WhatsApp send · password vault · Top-Ups Phase 5 · dropping prepaid columns · scraping the supplier portal.

## Implementation order

Land Phase 1 before API. Land API before the web lists depend on it. Do not merge a UI that writes a Sale without the refund 409 test.
