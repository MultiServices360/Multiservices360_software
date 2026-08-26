# Spec: pgsharp-operations-upgrade

Locked proposal: `docs/sdd/pgsharp-operations-upgrade/proposal.md`
Design reference: `docs/sdd/pgsharp-operations-upgrade/design.md`

---

## Domain: gaming-mailbox-crud (NEW)

| Req | Rule |
| :--- | :--- |
| **Mailbox List** | `GET /api/v1/gaming/mailboxes` returns all mailboxes with `accountsCount` and status. |
| **Mailbox Update** | `PATCH /api/v1/gaming/mailboxes/:id` updates `email`, `password` (re-encrypted), `label`, `isActive`. |
| **Mailbox Delete Guard** | `DELETE /api/v1/gaming/mailboxes/:id` MUST reject with HTTP 409 Conflict if linked to $\ge 1$ KEYs. |
| **Mailbox Frontend** | `/pgsharp/correos` UI shows data cards/table, creation modal, edition modal, copy password, and delete guard. |

---

## Domain: pgsharp-key-lifecycle (NEW)

| Req | Rule |
| :--- | :--- |
| **Edit KEY Header** | `PATCH /api/v1/gaming/accounts/:id` allows modifying `mailboxId` (updates `email` and snapshots password), dates, cost, notes. |
| **Delete KEY** | `DELETE /api/v1/gaming/accounts/:id` deletes account if all slots are vacant/available; rejects if slots are occupied. |
| **Detail Actions UI** | KEY detail page header provides dropdown with "Editar KEY" and "Eliminar KEY" actions. |

---

## Domain: pgsharp-dual-migration (MODIFIED)

| Req | Rule |
| :--- | :--- |
| **Migrate to New KEY** | Creates a fresh KEY, moves selected paying slots, and MUST reset `prepaidRenewalAmount = null` on source slots. |
| **Migrate to Existing KEY** | `POST /api/v1/gaming/accounts/:id/migrate-existing` validates target capacity, moves payers into available slots in target, and resets `prepaidRenewalAmount = null` on source slots. |
| **Dual-Mode UI** | `/pgsharp/cuentas/:id/migrar` provides Tab/Radio to choose between New KEY and Existing KEY with searchable picker. |

---

## Domain: pgsharp-universal-search (MODIFIED)

| Req | Rule |
| :--- | :--- |
| **Multi-field matching** | Search matches case-insensitively across `customerName`, `customerWhatsapp` (ignoring formatting), `pgsharpKey`, and `email`. |
| **Global ⌘K and Tables** | Extends query params and UI filters so typing any client name or phone locates the exact KEY and slot. |
