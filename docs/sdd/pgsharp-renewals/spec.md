# Spec: pgsharp-renewals (concat mirror)

Locked proposal: `docs/sdd/pgsharp-renewals/proposal.md`. Full domain specs under `docs/sdd/pgsharp-renewals/specs/*/spec.md`.

**Baseline Phase 1+2:** metrics 7d; dual `accountId` unique + non-unique `pgsharpKey`; Sale without `claimId`; no renew/migrate/board.

---

## Domain: pgsharp-renewals (NEW)

| Req | Rule |
|-----|------|
| Board | MUST group KEY: expiring soon (**4d**), expired, active; MUST warn AVAILABLE slots |
| Full renew | All occupied renew → SAME KEY; +1 calendar month (same DOM, EOM clamp, editable); explicit button |
| Partial renew | MUST NOT extend old KEY; MUST create NEW KEY for payers only; soft ~2 paid / warn AVAILABLE |
| Lookup | MUST search by KEY or claimId |
| WhatsApp | MUST copyable ES template (KEY, dates, claimId); MUST NOT auto-send |
| Margin | MUST show cost / Σ pricePaid / profit in Bs; warn if revenue&lt;cost; no FX |

**Scenarios:** 4d board; metrics≠7; empty slot on `127AAB90-…` (+591 71200401, 75113570); full renew 3/3 same KEY; Jan31→Feb EOM; full renew blocked if not all occupied; partial Key1 1/2; Key2 2/3 no extend; soft 2-paid; find claimId; find KEY; copy template; margin 66/3×22; underfunded warn.

---

## Domain: pgsharp-key-identity (NEW)

| Req | Rule |
|-----|------|
| KEY unique | One GamingAccount = one unique `pgsharpKey` |
| Gmail shared | Same email MAY span many KEYs; SHARED_EXPIRY stays KEY-level |
| Align ids | `accountId` MUST = `pgsharpKey` (or deprecate dual); backfill; index KEY/endDate/email |
| WhatsApp | Same phone MUST be allowed across KEYs over time |

**Scenarios:** duplicate KEY rejected; board one row/KEY; two KEYs same Gmail different ends; create syncs ids; +591 78671099 on successive KEYs OK.

---

## Domain: pgsharp-accounts (DELTA)

**ADDED:** KEY margin on detail; empty-slot warning; full-renew control; partial-migrate path.  
**MODIFIED:** expiring window **4d** (was 7); create uniqueness on KEY + aligned accountId (was accountId-only unique).

**Scenarios:** margin underfunded soft warn; 1/3 AVAILABLE warn; Renovar KEY; migrate 2 payers; day-5 active / day-4 soon; create KEY BBB….

---

## Domain: pgsharp-sales (DELTA)

**ADDED:** unique never-reuse `claimId` on Sale; Sale→device→KEY resolve; WhatsApp template via claimId.  
**MODIFIED:** assign creates Sale+claimId+history (was saleId only).

**Scenarios:** assign emits claimId; never reuse; resolve claim→KEY; template fields; happy assign +591 71200401 @22; reject OCCUPIED.

---

## Coverage checklist

Board · full renew · partial migrate · claimId · empty-slot · margin Bs · calendar month · lookup KEY/claimId · WhatsApp copy-only.
