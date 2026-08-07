# Proposal: PGSharp Renewals Board

## Intent

Operators currently track KEY renewals in notes → WhatsApp. That breaks when **not everyone renews** (must buy a **new KEY** for payers so non-payers lose access on the old KEY) and when a KEY still has an empty slot to sell. Replace ad-hoc notes with a KEY-centric renewals module: board by expiry, full renew vs migrate-to-new-KEY, Claims IDs, margin in Bs, and copyable WhatsApp delivery text.

## Scope

### In Scope
- KEY as operational unit (`pgsharpKey` UUID unique); Gmail = shared credential across many KEYs
- Renewals board: **expiring soon (4 days)** / expired / active; warn on **empty slots**
- **Full renew**: all occupied slots renew → extend **same KEY** by +1 calendar month (suggested, editable)
- **Partial renew**: do **not** extend old KEY; create **new KEY**; move only paying WhatsApps; old KEY expires on original date
- Soft guidance: typically buy KEY when ~2 customers paid (44 Bs); rarely with 1; third slot often pending
- Economics UI: `costPrice` (~66 Bs) vs sum of slot `pricePaid` (~22 Bs each) → show revenue / cost / profit in Bs (no FX automation)
- `claimId` unique never reused; search complaints by KEY or claimId; WhatsApp template copy
- Align identity: `accountId = pgsharpKey` (or unique on `pgsharpKey` only)

### Out of Scope
- Auto-send WhatsApp (Meta API / bots)
- Full Expense ledger / supplier APIs
- Automatic USD→Bs exchange rate
- TopUp / streaming
- Customer CRM beyond WhatsApp on slots

## Capabilities

### New Capabilities
- `pgsharp-renewals`: board, full renew, partial migrate-to-new-KEY, empty-slot warnings, claimId, WhatsApp template
- `pgsharp-key-identity`: KEY-centric identity + Gmail grouping

### Modified Capabilities
- `pgsharp-accounts`: KEY primary; expiry views; assign emits claimId; margin summary
- `pgsharp-sales`: Sale stores claimId; links device + KEY

## Approach (chosen — locked 2026-08-05)

**KEY-centric.** One `GamingAccount` = one KEY. Many KEYs share one Gmail `email`.

```
KEY por vencer (4 días)
  → ¿Todos los slots ocupados renuevan?
       SÍ  → Renovar misma KEY (+1 mes calendario, fecha editable)
       NO  → Comprar KEY nueva → pasar solo quienes pagaron
             KEY vieja NO se extiende (vence y cortan los que no pagaron)
  → Si queda slot AVAILABLE → aviso “slot pendiente de vender”
```

**Why not extend the same KEY on partial renew?** Extending would let non-payers keep access. Operator buys a fresh KEY for payers only.

**Duration:** default end date = start/previous end **+ 1 calendar month, same day-of-month**; if day missing (31 Jan → Feb) clamp to last day of target month; UI allows override.

**Money:** operator enters Bs amounts; show `sum(pricePaid) − costPrice` as profit; do not hard-block on underfunding (show warning if revenue &lt; cost).

## Domain model deltas

| Change | Detail |
|--------|--------|
| `GamingAccount.pgsharpKey` | `@unique`; primary operator identity |
| `GamingAccount.accountId` | Sync to KEY / deprecate dual identity |
| Indexes | `accountEndDate`, `email` |
| `Sale.claimId` | Unique string, never reused |
| History | Full renew extension; partial migrate (close cycles on old KEY for moved slots; new history on new KEY) |
| Metrics | Expiring in **4** days; count AVAILABLE slots per KEY |

## Acceptance scenarios (real keys)

1. **Partial renew (Aug 11 style)** — Two KEYs expire ~11 ago (6 numbers). Key1: 1 renews; Key2: 2 renew. Operator creates **new KEY(s)** for payers only; old KEYs are **not** extended. Non-payers lose access when old end date hits.
2. **Full renew** — All 3 numbers on a KEY renew → button “Renovar KEY” extends `accountEndDate` +1 calendar month; same KEY UUID; new claimIds only if re-delivery needed.
3. **Empty slot** — KEY `127AAB90-D3F6-49E5-9C97-D51CF97425EC` → 05 sep; `+591 71200401`, `+591 75113570`; 1 AVAILABLE → UI shows pending slot to sell.
4. **Same phone across KEYs** — `+591 78671099` on multiple KEYs over time; allowed.
5. **Claims + WhatsApp** — After assign, template with KEY, dates, duration, unique claimId; search later by KEY or claimId.
6. **Margin** — cost 66 Bs, three sales at 22 Bs → revenue 66, profit ~6 Bs shown on KEY detail.

## Non-goals

Auto WhatsApp send · Expense workflows · TopUp · Live FX · Changing SHARED_EXPIRY (end date remains KEY-level).

## Affected Areas

| Area | Impact |
|------|--------|
| `packages/database` Prisma + migration | Modified |
| `packages/shared` Zod | Modified |
| `apps/api/.../pgsharp` | Renew + migrate use cases |
| `apps/web/.../pgsharp` | Board, renew/migrate UI, template, warnings |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Operator extends old KEY by mistake on partial | Med | UI: partial path only offers “Nueva KEY”; full renew requires all occupied marked renewing |
| Dual identity migration | Med | Backfill `accountId=pgsharpKey`; unique on key |
| Underfunded KEY purchase | Low | Soft warning revenue &lt; cost; no hard block |

## Rollback Plan

Revert migration; feature-flag renewals routes; fall back to notes.

## Dependencies

- Phase 1+2 PGSharp slice (accounts, Serializable assign, Sale↔device)
- Field encryption for Gmail passwords

## Success Criteria

- [ ] Full renew extends same KEY +1 calendar month (editable)
- [ ] Partial renew creates new KEY and does not extend old KEY
- [ ] Board: expiring (4d) / expired / active + empty-slot warnings
- [ ] claimId unique; lookup by KEY or claimId; WhatsApp template copy
- [ ] Margin Bs visible (cost vs sum pricePaid)
- [ ] Same WhatsApp allowed on multiple KEYs over time

## Decisions locked (operator 2026-08-05)

| Topic | Decision |
|-------|----------|
| Claims ID | Auto unique, never repeats; lookup by **KEY** or **claimId** |
| Expiring soon | **4 days** before `accountEndDate` |
| Full renew | Same KEY; explicit renew action; +1 calendar month (editable) |
| Partial renew | **New KEY** for payers; old KEY not extended |
| Buy KEY timing | Soft: often when **2** paid (~44 Bs); warn remaining AVAILABLE slots |
| Money | Bs only; ~66 cost / ~22 per slot (editable); show profit; no FX API |
| Duration | +1 calendar month same day; clamp end-of-month; allow manual override |

## Status

Proposal **approved with locked rules**. Next: `sdd-spec` + `sdd-design` (then tasks/apply).
