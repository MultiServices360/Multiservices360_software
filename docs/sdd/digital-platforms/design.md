# Design: Digital platforms

## Context

`Sale` is the only revenue book. Top-Ups already attach a Pokémon order 1:1 to a Sale. Streaming and tools need the same cash path and must not reuse Pokémon tables: coin packs, USD, and PTC login do not describe a Netflix receipt.

This design implements `docs/sdd/digital-platforms/proposal.md`. The Nest module, web routes, and additive migration are in the tree.

## Goals

- One Nest module and one web feature, two sidebar entries
- Receipt in Bs: supplier transaction number, cost, sale price, duration
- Inclusive day bar and a confirmed `REEMBOLSO` expense
- Zod in `@ms360/shared`; Spanish UI; English identifiers

## Non-Goals

Password vault · customer portal · WhatsApp auto-send · supplier scraping · Top-Up table reuse · deleting Sales · changing the finance summary formula · dropping PGSharp prepaid columns

## Architecture

```
UI /app/plataformas/streaming | /herramientas
        │
        ▼
PlatformController  (/platforms)
        │
   ┌────┼─────────┬──────────┬─────────┐
   ▼    ▼         ▼          ▼         ▼
 SKU  Supplier  Order      Progress  Refund
 Use  UseCase   UseCase    UseCase   UseCase
 Cases
   │
   └── PlatformRepository
              │
     Prisma $transaction (Product + SKU, or Sale + Order, or Expense + status)
              │
         Sale + Expense ──→ GET /finance/summary (unchanged sums)
```

Controller → use case → abstract `PlatformRepository` → `PrismaPlatformRepository`. No Prisma in use cases. `class-validator` is forbidden.

### Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Ledger | Reuse `Sale` 1:1 via `PlatformOrder.saleId` | Cobros QR already sums Sales |
| Tables | New `Platform*` models | Do not overload `TopUpSku` |
| Money | Bs on the receipt; no FX | The supplier portal prices in Bs |
| Offer | Optional `referenceCostBs` | Each receipt can differ (18 vs 19) |
| Claim code | `supplierTransactionRef` unique, copyable | Supplier will not honor `Sale.claimId` |
| Duration | Integer days, default 30, minimum 1 | Portal does not report time left |
| Bar | Inclusive calendar days, America/La_Paz, cap at duration | Day 3 of 30 is 3/30 |
| Prorate | `consumed = round(price × used / duration, 2)`; `refund = round(price − consumed, 2)` | 30 Bs, day 3 → refund 27; cents cannot drift |
| Refund | Expense `REEMBOLSO`; Sale untouched; one `refundExpenseId` | Bank movement is money out, not a voided QR |
| Direct buy | `PlatformSupplierKind.SELF_OPERATED` on the same form | No second module later |
| Product | One `Product` per SKU, `category=PLATFORM` | `Sale.productId` stays required |
| Roles | ADMIN and OPERATOR | Same as Top-Ups sales |
| Delete | Soft `isActive` on catalog | Production rows stay |

## Data model

Additive only. Never `DROP` Top-Up or PGSharp columns in this work.

```prisma
enum ProductCategory { GAMING TOPUP PLATFORM }
enum PlatformFamily { STREAMING AI DESIGN VIDEO AUTOMATION }
enum PlatformSupplierKind { MARKETPLACE SELF_OPERATED }
enum PlatformOrderStatus { ACTIVE FAILED REFUNDED }

model PlatformSupplier {
  id        String               @id @default(cuid())
  name      String
  kind      PlatformSupplierKind
  notes     String?
  isActive  Boolean              @default(true)
  createdAt DateTime             @default(now())
  updatedAt DateTime             @updatedAt
  offers    PlatformOffer[]
  orders    PlatformOrder[]
}

model PlatformSku {
  id                  String         @id @default(cuid())
  productId           String         @unique
  product             Product        @relation(...)
  family              PlatformFamily
  name                String
  screenCount         Int?
  defaultDurationDays Int            @default(30)
  isActive            Boolean        @default(true)
  createdAt           DateTime       @default(now())
  updatedAt           DateTime       @updatedAt
  offers              PlatformOffer[]
  orders              PlatformOrder[]
}

model PlatformOffer {
  id              String           @id @default(cuid())
  supplierId      String
  skuId           String
  referenceCostBs Decimal          @db.Decimal(12, 2)
  isActive        Boolean          @default(true)
  supplier        PlatformSupplier @relation(...)
  sku             PlatformSku      @relation(...)
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  @@unique([supplierId, skuId])
}

model PlatformOrder {
  id                     String              @id @default(cuid())
  saleId                 String              @unique
  sale                   Sale                @relation(...)
  skuId                  String
  supplierId             String
  soldByUserId           String
  customerId             String?
  whatsapp               String?
  supplierTransactionRef String              @unique
  startsAt               DateTime            @db.Date
  durationDays           Int
  costBs                 Decimal             @db.Decimal(12, 2)
  salePriceBs            Decimal             @db.Decimal(12, 2)
  status                 PlatformOrderStatus @default(ACTIVE)
  refundExpenseId        String?             @unique
  refundAsOf             DateTime?           @db.Date
  notes                  String?
  createdAt              DateTime            @default(now())
  updatedAt              DateTime            @updatedAt

  @@index([status])
  @@index([startsAt])
}
```

`Sale` gains an optional `platformOrder` back-relation. `Expense` stays as it is; the refund row uses category `REEMBOLSO` and platform `streaming` or `herramientas`.

Migration: `ALTER TYPE ... ADD VALUE` and `CREATE TABLE` only.

## Shared

| Symbol | Role |
|--------|------|
| `proratePlatformPlan` | daysUsed, consumedBs, refundBs |
| `PLATFORM_FAMILIES` | enum + Spanish labels (Streaming, IA, Diseño, Video, Automatización) |
| `countInclusiveDays(startsAt, asOf)` | calendar dates in America/La_Paz |
| Zod create/list schemas | same objects for API and forms |
| `EXPENSE_CATEGORIES.REFUND = "REEMBOLSO"` | additive |
| `FINANCE_PLATFORMS.STREAMING = "streaming"` | additive |
| `FINANCE_PLATFORMS.HERRAMIENTAS = "herramientas"` | additive |

Menu `streaming` filters family STREAMING. Menu `tools` filters the other four families. Refund platform is `streaming` only for family STREAMING; every tool family uses `herramientas`.

## API

All routes require ADMIN or OPERATOR.

| Method | Path | Effect |
|--------|------|--------|
| GET/POST | `/platforms/skus` | List (optional `menu`) and create SKU + Product |
| PATCH | `/platforms/skus/:id` | Name, screens, duration default, isActive |
| GET/POST | `/platforms/suppliers` | List and create |
| PATCH | `/platforms/suppliers/:id` | Name, kind, notes, isActive |
| GET/POST | `/platforms/offers` | Optional reference cost; duplicate pair → 409 |
| GET | `/platforms/orders` | `page`, `pageSize` ≤ 50, `menu`, `status`, `q` |
| POST | `/platforms/orders` | Order + Sale in one transaction; duplicate txn → 409 |
| GET | `/platforms/orders/:id` | Includes progress fields |
| POST | `/platforms/orders/:id/fail` | ACTIVE → FAILED; Sale stays |
| POST | `/platforms/orders/:id/refund` | Body `{ asOf? }`; creates Expense; 409 if already refunded |

Inactive SKU or supplier → 400 on create. `password` keys are not in the Zod object (stripped).

## Web

Feature folder `apps/web/src/features/platforms/`.

| Route | UI |
|-------|----|
| `/app/plataformas/streaming` | Orders for STREAMING, day bar, copy txn |
| `/app/plataformas/herramientas` | Orders for tool families, family chip |
| `/app/plataformas/:menu/nueva` | Same form: family-filtered SKU, supplier, txn, cost, sale price, days, customer or WhatsApp |
| `/app/plataformas/:menu/catalogo` | SKUs, suppliers, optional offers |

Listing uses the shared admin list pattern (search, filters, grid/list, pagination). No horizontal-scroll table as the phone layout.

Order card:

- Product, family, supplier, screens
- **Nro. transacción proveedor** with copy
- Bar `daysUsed/durationDays`
- Consumido / A devolver
- **Registrar reembolso** opens a confirm step; it does not post on card render

Spanish copy. Identifiers stay English.

## Refund sequence

1. Read `startsAt`, `durationDays`, `salePriceBs`.
2. `asOf` defaults to today in La Paz.
3. Compute with `proratePlatformPlan`.
4. In one transaction: insert Expense, set `refundExpenseId` and status `REFUNDED`.
5. Do not update `Sale`.

## Testing

- Unit: day 1, day 3 → 27 Bs, cap at duration, 20 Bs / 30 days / 10 days → 6.67 + 13.33.
- API: create books one Sale; duplicate txn 409; refund twice 409; Sale revenue unchanged.
- Finance: October sale + November expense land in the right months.
- Web: Streaming hides Canva; Herramientas shows Diseño on Canva; copy control reads the supplier number.
