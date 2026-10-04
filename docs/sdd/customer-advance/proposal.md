# Proposal: Customer advance balance

## Problem

Adelanto was stored on `GamingDevice` (`prepaidRenewalAmount`). Operators who assigned a returning customer by `@usuario` onto a new KEY left the old KEY showing "Adelanto". Cashflow mental model was also confusing: prepaid looked tied to a KEY instead of the person.

## Locked rules

1. Advance balance lives on `Customer` (`advanceBalance`).
2. **Add advance** = credit only. No `Sale`, no Cobros QR.
3. **Assign / migrate with sale** = consume `min(pricePaid, advanceBalance)` in the same transaction as the Sale.
4. One-time migrate: existing device prepaid → sum into customer balance, then clear device fields.
5. Stop writing/using device prepaid in UI and new code paths.
6. WhatsApp reminder stays **manual** (copy template). Auto-send and customer portal are later.

## Success

- PE (and any) prepaid slots appear as profile adelanto after migrate.
- Profile shows balance; list filter "Con adelanto".
- Assign by usuario prefills price and consumes balance.
- Cards/slots chip when customer has advance; no slot prepaid menus.
