# Digital platforms — SDD

Sell streaming accounts and digital tools (AI, design, video, automation) next to PGSharp and Top-Ups. Cash lands on the same `Sale` ledger. A supplier receipt number is the only claim code when Netflix, Vix, or Paramount fails.

**Status:** implemented 2026-10-06. Migration `20261006120000_add_digital_platforms` is additive. Streaming left the parked list.

## Read this first

| File | What it answers |
|------|-----------------|
| [proposal.md](./proposal.md) | Why, what is in and out, locked rules |
| [design.md](./design.md) | Module shape, tables, routes (no Pokémon tables) |
| [spec.md](./spec.md) | Short mirror of every requirement |
| [specs/](./specs/) | Given/When/Then per domain |
| [tasks.md](./tasks.md) | Implementation order after this SDD is accepted |

## Locked operator rules (2026-10-06)

1. One engine, two menus: **Streaming** and **Herramientas**. Herramientas keeps family chips so Canva is not labeled AI.
2. Today the operator buys from a marketplace supplier (same idea as Pokémon Top-Ups). `SELF_OPERATED` exists on day one for a later direct buy. It is not a second module.
3. Registering a paid order creates one `Sale`. Cobros QR for that month goes up. The supplier transaction number is stored and copyable. It is not `Sale.claimId`.
4. The supplier does not report time left. The bar uses calendar days from the start date, inclusive, over `durationDays` (default 30).
5. A failure shows consumed Bs and refund Bs. Nothing hits caja until the operator confirms **Registrar reembolso**. The original Sale stays. The refund is an `Expense` so net cash drops by the money that left the bank.
6. No password vault. No customer portal. No WhatsApp auto-send.

## Example

Charged 30 Bs for 30 days. The account fails on day 3 (that day counts as used).

- Consumed: 3 Bs
- Refund due: 27 Bs
- After confirm: one expense of 27 Bs, order status `REFUNDED`, Sale revenue unchanged
