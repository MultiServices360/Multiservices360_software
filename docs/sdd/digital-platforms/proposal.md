# Proposal: Digital platforms

## Intent

Operators already buy Netflix, Vix, Paramount, and similar plans from a supplier portal (receipt: transaction number, date, purchase price in Bs, product name, screens). They also sell AI and other tools (ChatGPT, Gemini Pro / Antigravity, Cursor, Canva, CapCut, scripts, Kilbot). Today that lives outside the app, so caja does not see the QR and a failure has no claim code or prorated refund.

Add one POS: catalog by family, supplier, receipt number, day bar, and a confirmed refund that leaves the bank through `Expense` without deleting the `Sale`.

## Scope

### In Scope

- Families: `STREAMING`, `AI`, `DESIGN`, `VIDEO`, `AUTOMATION`
- Menus: `/app/plataformas/streaming` and `/app/plataformas/herramientas` (tools = AI + design + video + automation)
- SKU: name, family, optional screen/profile count, default duration days
- Suppliers: `MARKETPLACE` or `SELF_OPERATED`
- Optional offer: reference cost in Bs per supplier+SKU (not required to sell)
- Order: customer or WhatsApp, supplier transaction number (unique, copyable), start date, duration days, cost Bs, sale price Bs
- Day bar and prorated refund preview
- Confirm refund → one `Expense` category `REEMBOLSO`, platform `streaming` or `herramientas`
- `ProductCategory.PLATFORM`; each SKU owns a `Product`; each paid order owns one `Sale`

### Out of Scope

- Storing account email passwords or cookie vaults
- Customer portal / login
- WhatsApp Business API or automatic reminders
- Scraping the supplier site (GameDeck or others)
- Reusing `TopUpSupplier` / `TopUpSku` / `TopUpOrder`
- Dropping PGSharp `prepaid_renewal` columns
- Top-Ups Phase 5 polish
- Editing a Sale after create (price corrections stay on the existing finance flow, not this module)

## Capabilities

### New Capabilities

- `platform-catalog`: families, SKUs, suppliers, optional offers
- `platform-orders`: POS, supplier transaction number, day bar
- `platform-refund`: prorate and confirmed expense
- `platform-finance`: Sale in the monthly summary; refund expense reduces net

### Modified Capabilities

- `finance`: additive expense category `REEMBOLSO` and platforms `streaming` / `herramientas`. Summary formula unchanged.

## Approach (chosen — locked 2026-10-06)

**Receipt, not warehouse.** Each purchase has its own supplier price (the portal showed cost 18 Bs and “precio actual” 19 Bs). The order snapshots that receipt. An offer is only a reference for next time.

```
SKU (Netflix 1 mes, 1 pantalla, STREAMING, 30 days)
  → Supplier GameDeck (MARKETPLACE)
  → Order: supplier txn 38049-…, cost 18 Bs, sale 30 Bs, start date
  → Sale snapshot (COGS + revenue + profit)
  → Bar: elapsed calendar days / 30
  → On fail day 3: preview refund 27 Bs
  → Confirm → Expense 27 Bs, status REFUNDED
```

**Why a new module?** Pokémon SKUs are coin packs in USD. Mixing Netflix into `TopUpSku` would lie about units, FX, and PTC login.

**Why keep the Sale?** Finanzas already sums every `Sale`. Deleting it would hide the QR that actually arrived. The refund is money leaving later, so it is an expense.

**Why not Sale.claimId for the supplier number?** `claimId` is MultiServices360’s own id (PGSharp delivery, Top-Ups). The supplier will only honor their number.

**Self-operated** is a supplier kind. When the operator buys direct, the same order stores their own receipt id.

## Domain model deltas

| Change | Detail |
|--------|--------|
| `ProductCategory.PLATFORM` | Additive enum value |
| `PlatformFamily` | STREAMING, AI, DESIGN, VIDEO, AUTOMATION |
| `PlatformSupplierKind` | MARKETPLACE, SELF_OPERATED |
| `PlatformOrderStatus` | ACTIVE, FAILED, REFUNDED |
| `PlatformSupplier` | name, kind, notes, isActive |
| `PlatformSku` | 1:1 Product, family, name, screenCount?, defaultDurationDays |
| `PlatformOffer` | optional unique supplier+sku, referenceCostBs |
| `PlatformOrder` | unique saleId; unique supplierTransactionRef; dates; durationDays; money; status; refundExpenseId? |
| `Expense` | category REEMBOLSO; platform streaming or herramientas |
| `Sale.platformOrder` | optional 1:1 |

## Family map

| Family | Menu | Examples |
|--------|------|----------|
| STREAMING | Streaming | Netflix, Vix, Paramount, Disney+, Max, Prime, Crunchyroll |
| AI | Herramientas | ChatGPT, Gemini Pro / Antigravity, Google Cloud, Cursor |
| DESIGN | Herramientas | Canva |
| VIDEO | Herramientas | CapCut |
| AUTOMATION | Herramientas | Scripts, Kilbot, similar bots |

## Acceptance scenarios (operator)

1. **Netflix receipt** — txn, cost 18 Bs, sale price, 1 screen, 30 days → Sale in that month; txn copyable; bar starts at day 1 on the start date.
2. **Fail on day 3** — 30 Bs / 30 days → consumed 3 Bs, refund preview 27 Bs. Caja unchanged until confirm.
3. **Confirm refund** — expense 27 Bs `REEMBOLSO`; order `REFUNDED`; second confirm rejected; Sale revenue still 30 Bs.
4. **Herramientas filter** — Canva is DESIGN, not AI. Streaming menu does not list ChatGPT.
5. **Direct buy later** — supplier kind `SELF_OPERATED` uses the same order form.
6. **Inactive catalog** — inactive SKU or supplier cannot be sold.

## Non-goals

Password vault · portal · auto WhatsApp · supplier scraping · Pokémon table reuse · Sale deletion · finance formula rewrite.

## Affected Areas

| Area | Impact |
|------|--------|
| `packages/database` Prisma + migration | New, additive |
| `packages/shared` Zod + prorate helper | New |
| `apps/api/.../platforms` | New module |
| `apps/web/.../platforms` | New feature, two routes |
| Finance summary | Unchanged query; new Sale rows and one expense category |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Refund double-counted | Med | One `refundExpenseId` per order; second confirm 409 |
| Rounding drifts a centavo | Med | One shared helper, 2 decimal Bs, remainder = sale − consumed |
| Operator confuses claimId with supplier txn | Med | UI label “Nro. transacción proveedor”; copy button only on that field |
| Day count off by one | Med | Inclusive calendar days; spec example is the test |

## Rollback Plan

Docs-only until implementation. Implementation rollback: stop calling the new routes; do not drop columns that already hold production receipts. Additive migration only.
