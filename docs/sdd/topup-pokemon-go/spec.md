# Spec: topup-pokemon-go (concat mirror)

Locked proposal: `docs/sdd/topup-pokemon-go/proposal.md`. Full specs under `docs/sdd/topup-pokemon-go/specs/*/spec.md`.

**Baseline:** PGSharp + finance only. No TOPUP category, no recarga POS.

---

## Domain: topup-catalog (NEW)

| Req | Rule |
|-----|------|
| SKU | MUST store kind, name, baseUnits ≥ 1, bonusUnits ≥ 0, optional officialUsdHint; MUST own a Product `category=TOPUP` |
| Supplier | MUST be MARKETPLACE or SELF_OPERATED; regionCode optional |
| Offer | MUST be unique (supplier, SKU); costUsd > 0; inactive without delete |
| Seed | MUST be idempotent by name; MUST NOT duplicate |
| Inactive | Inactive SKU or supplier MUST NOT be sold |

**Scenarios:** create 550 coins; Propio SELF_OPERATED; duplicate offer 409; seed twice; sell inactive rejected.

---

## Domain: topup-orders (NEW)

| Req | Rule |
|-----|------|
| POS | MUST record WhatsApp, SKU, supplier, costUsd, fxRateBs, salePriceBs |
| PTC | MAY store username; MUST NOT store password |
| Money | costBs MUST equal KEY rounding (USD × FX, 2 decimals); Sale snapshot MUST match |
| List | MUST paginate server-side (default 12, max 50); MAY filter q + status |
| Status vs cash | Sale MUST be created only when the pedido represents collected cash (see finance spec). FAILED MUST NOT book revenue |

**Scenarios:** happy deliver; no password field; FX snapshot; search WhatsApp; FAILED no Sale.

---

## Domain: topup-comparison (NEW)

| Req | Rule |
|-----|------|
| Cheapest | MUST flag lowest costUsd among active offers of active suppliers |
| Units | MUST show cost per (base+bonus) unit when total > 0 |
| FX | MUST show costBs at current AppSettings rate (preview; orders still snapshot their own FX) |

**Scenarios:** two offers, cheaper flagged; bonus units in per-unit; inactive offer hidden.

---

## Domain: topup-finance (DELTA)

**ADDED:** Top-Up `Sale` rows in the same month aggregate as KEY sales.  
**Unchanged:** `GET /finance/summary` still sums all Sales; no new formula.

**Scenarios:** delivered recarga in September summary; FAILED recarga absent from summary.

---

## Coverage checklist

Catalog CRUD · seed idempotent · unique offer · inactive block · POS Sale snapshot · no password · compare cheapest · finance via Sale · FAILED must not inflate caja (gap until tasks 5.1).
