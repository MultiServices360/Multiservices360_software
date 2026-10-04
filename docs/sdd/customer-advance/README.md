# Customer advance (adelanto) — SDD

Prepaid credit lives on the **Customer profile**, not on a KEY slot. Registering an advance does **not** create a Sale / Cobros QR. Consuming it happens when assigning (or migrating) the customer onto a KEY — then a Sale is created and the profile balance drops.

**Status:** implementation on `feat/customer-advance` (2026-10-02).

## Read this first

| File | What it answers |
|------|-----------------|
| [proposal.md](./proposal.md) | Why, scope, locked rules |
| [design.md](./design.md) | Schema, API, UI, migration |
| [spec.md](./spec.md) | Requirements mirror |
| [tasks.md](./tasks.md) | Checklist |

## Out of scope

- Customer self-service portal / login
- Automatic WhatsApp sending (copy template only)
- DROP of `gaming_devices.prepaid_renewal_*` columns (null + stop writing; drop later)
