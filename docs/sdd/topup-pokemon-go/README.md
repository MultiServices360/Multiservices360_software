# Top-Ups Pokémon GO — SDD

POS for Pokémon GO recargas (PokéCoins, passes, storage, bags, tickets) plus supplier price comparison. Lives next to PGSharp; cash lands on the same `Sale` ledger as KEY slots.

**Status:** reverse-documented 2026-09-21 after implementation on `feature/topup-pokemon-go`. Code shipped first; this folder is the missing SDD (same shape as `docs/sdd/pgsharp-renewals/`).

## Read this first

| File | What it answers |
|------|-----------------|
| [proposal.md](./proposal.md) | Why we built it, what is in/out, locked business rules |
| [design.md](./design.md) | How the code is shaped (API, Prisma, UI routes) |
| [spec.md](./spec.md) | Short mirror of all requirements |
| [specs/](./specs/) | Full Given/When/Then contracts per domain |
| [tasks.md](./tasks.md) | What already shipped vs follow-ups |
| [exploration.md](./exploration.md) | Options we considered and the review findings |

## Alto / Medio / Bajo — what those words meant

The architecture review used **Alto / Medio / Bajo**. That is **not** a grade of the feature. It is **how soon to fix a gap** before operators live on this POS.

| Label | In plain language | Example in this module |
|-------|-------------------|------------------------|
| **Alto** | Fix before using this as daily cash. Wrong money or wrong Finanzas. | A sale marked Falló still writes a `Sale` and inflates the month. Screen money rounded to whole Bs. |
| **Medio** | Sales still work. Pattern drifts from Staff/PGSharp. Fix soon. | Catalog lists filter only in the browser; native `<select>` not the shared input class. |
| **Bajo** | Polish. Can wait. | Emerald/amber badges; `formatUsd` copied in three files. |

Nothing labeled Bajo blocks launch. Alto items are listed as remaining work in [tasks.md](./tasks.md) Phase 5.

## Locked operator decisions (2026-09-20)

Login top-up via PTC (username only, **never store password**). No warehouse stock — a pedido is buy + deliver. Self-operated buys are a supplier of kind `SELF_OPERATED`. FX from AppSettings (`usdBolivianoRate`), same rounding as KEY cost. Finanzas already sums every `Sale`.
