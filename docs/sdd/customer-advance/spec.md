# Spec: Customer advance (short)

1. Customer has `advanceBalance` (Bs), default 0.
2. Adding advance never creates a Sale.
3. Clearing advance never creates a Sale.
4. Assigning a slot for a customer with advance consumes min(price, balance) and creates a Sale for the full price paid.
5. Existing device prepaid rows migrate once into customer balances.
6. Operators no longer mark adelanto on a KEY slot; only on the customer profile.
7. List can filter customers with/without advance.
8. Manual WhatsApp reminder template available; no auto-send.
