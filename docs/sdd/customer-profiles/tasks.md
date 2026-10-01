# Tasks: Customer profiles

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~1500–2000 |
| 400-line budget risk | High |
| Chained PRs recommended | No (single feature, operator-approved) |
| Suggested split | Single PR |
| Delivery strategy | exception-ok |
| Chain strategy | size-exception |

Decision needed before apply: No
Chained PRs recommended: No
Chain strategy: size-exception
400-line budget risk: High

## Phase 1: Foundation

- [x] 1.1 `schema.prisma`: `Customer.username String? @unique`, `@@index([whatsapp])`
- [x] 1.2 Migration `20260929220000_add_customer_username` (additive SQL) + `migrate deploy` + `generate`
- [x] 1.3 `packages/shared/src/schemas/customers/customer.schema.ts` (usuario, create, update, list, responses)
- [x] 1.4 `assignGamingSlotSchema`: optional `customerId`, `customerUsername`

## Phase 2: API

- [x] 2.1 `apps/api/src/modules/customers` domain (entity, port, errors)
- [x] 2.2 Use cases: list, profile, create, update
- [x] 2.3 `PrismaCustomerRepository` + controller + mapper + module; wire `AppModule`
- [x] 2.4 PGSharp `assignSlot` uses `customerId` / sets `customerUsername`

## Phase 3: Web

- [x] 3.1 `features/customers` api + hooks
- [x] 3.2 `/app/clientes` list (grid/list, filters, pagination)
- [x] 3.3 Create / edit pages; profile page with stats
- [x] 3.4 Sidebar, crumb, routes
- [x] 3.5 Assign form customer picker + optional usuario

## Phase 4: Verification

- [x] 4.1 `shared` build, `api` + `web` check-types, `api` nest build; API boots with `CustomersModule` and `/api/v1/customers` returns 401 without session
- [ ] 4.2 Manual (requires login): first sale with usuario, repeat sale by pick, profile 2 purchases, duplicate usuario error
