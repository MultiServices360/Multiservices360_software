# Proposal: Customer profiles

## Intent

Assigning a KEY slot means copying the customer's WhatsApp and typing their name every time. WhatsApp usernames now hide numbers on profiles, so the operator cannot even read it back later. Give each repeat buyer an internal **usuario**: ask the number once, then find the customer by usuario and assign in seconds. The same profile shows how many times they bought, laying ground for loyalty discounts and self-registration later.

## Scope

### In Scope
- `Customer.username`: unique, lowercase handle (`juanpogo`)
- Customers admin module: list (search usuario / nombre / número), create, edit, profile
- Profile stats: purchases count, total spent Bs, last purchase, active KEY slots, recent purchases
- PGSharp assign: search and pick a customer (autofill name + WhatsApp, link by id); or type manually and optionally create the usuario in the same assign

### Out of Scope
- Customer self-registration (link, Google, password)
- Loyalty discounts
- Linking Top-Up orders to customers
- Merging duplicate customers
- Auto-detecting phone numbers from WhatsApp usernames (impossible by design)

## Capabilities

### New Capabilities
- `customer-profiles`: usuario, CRUD, profile stats, assign picker

### Modified Capabilities
- `pgsharp-sales`: assign accepts `customerId` / `customerUsername`

## Approach

```
First sale  → assign manually: nombre + WhatsApp + usuario (optional field)
Next sale   → assign: "Buscar cliente" → pick → name + WhatsApp filled → Sale linked to same Customer
Profile     → Sale.count / sum / max(soldAt) + OCCUPIED slots
```

Builds on the existing `Customer` table (already auto-created by WhatsApp on assign). No new identity table.

## Decisions locked (operator 2026-09-29)

| Topic | Decision |
|-------|----------|
| Identifier | **Usuario only**, unique, `[a-z0-9._]{3,30}`, leading `@` stripped. No auto code for now |
| WhatsApp | **Required** on customers created in the module |
| Existing customers | Keep working without usuario; operator adds it gradually |
| WhatsApp uniqueness | Enforced in application (one customer per number on create/edit), not a DB constraint (legacy duplicates may exist) |
| Future login | Usuario becomes the customer's handle; auth will be a separate table, never staff `User` |

## Affected Areas

| Area | Impact |
|------|--------|
| `packages/database` | Additive column + indexes |
| `packages/shared` | New customer schemas; assign schema gains 2 optional fields |
| `apps/api/src/modules/customers` | New hexagonal module |
| `apps/api/src/modules/pgsharp` | Assign links customer |
| `apps/web/src/features/customers` | New feature |
| `apps/web/src/features/pgsharp` | Assign form picker |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Legacy duplicate WhatsApps | Med | No DB unique on whatsapp; picker shows all matches; merge tool later |
| Usuario typo collides | Low | Unique index + clear 409 message |
| Picked customer then edited WhatsApp in form | Low | Picking locks name/WhatsApp; "Cambiar" clears selection |

## Rollback Plan

Hide the Clientes nav and the picker. The nullable `username` column and indexes are harmless; do not drop in production.

## Success Criteria

- [ ] Customer created with usuario; duplicate usuario rejected
- [ ] Second assign by picking the customer without retyping name/WhatsApp
- [ ] Profile shows purchase count and total Bs from Sales
- [ ] Old manual assign still works unchanged
