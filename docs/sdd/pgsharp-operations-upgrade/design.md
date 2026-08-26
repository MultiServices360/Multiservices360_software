# Design: PGSharp Operations Upgrade & Gaming Mailbox Management

## Architecture Overview

This design addresses 4 operational pillars in PGSharp:
1. **Full Mailbox CRUD (`/pgsharp/correos`)** with relational safety.
2. **KEY Header Lifecycle (Edit & Delete)** for typo correction and inventory hygiene.
3. **Dual-Mode Slot Migration (New KEY vs Existing KEY)** with atomic transaction and advance cleanup.
4. **Unified Multi-Field Search** across Client Name, WhatsApp, KEY, and Gmail.

```
┌────────────────────────────────────────────────────────────────────────┐
│                               APPS / WEB                               │
│  ┌──────────────────┐  ┌───────────────────┐  ┌─────────────────────┐  │
│  │ /pgsharp/correos │  │  Detail (Edit/Del)│  │ /migrar (Dual Mode) │  │
│  └────────┬─────────┘  └─────────┬─────────┘  └──────────┬──────────┘  │
│           │                      │                       │             │
│           └──────────────────────┼───────────────────────┘             │
│                                  ▼                                     │
│                     Shared Zod Contracts & DTOs                        │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ HTTP (NestJS)
┌──────────────────────────────────▼─────────────────────────────────────┐
│                               APPS / API                               │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                       PgsharpController                          │  │
│  └───────────────────┬──────────────────────────┬───────────────────┘  │
│                      │                          │                      │
│     ┌────────────────▼───────────────┐ ┌────────▼────────────────────┐ │
│     │     Mailbox & KEY Use Cases    │ │    Dual Migration Use Cases │ │
│     │ - UpdateGamingMailbox          │ │ - MigratePayersToNewKey     │ │
│     │ - DeleteGamingMailbox (Guarded)│ │ - MigratePayersToExistingKey│ │
│     │ - UpdateGamingAccount          │ │   (Cleans Source Advance)   │ │
│     │ - DeleteGamingAccount          │ └─────────────────────────────┘ │
│     └────────────────┬───────────────┘                                 │
│                      │                                                 │
│                      ▼                                                 │
│       PostgreSQL Database (Prisma ORM with Transactions)               │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Domain Models & Business Rules

### A. GamingMailbox Guarded Deletion
- **Rule:** A mailbox cannot be deleted if referenced by any `GamingAccount`.
- **Backend check:**
  ```typescript
  const linkedCount = await prisma.gamingAccount.count({ where: { mailboxId: id } });
  if (linkedCount > 0) {
    throw new ConflictException(`No se puede eliminar el correo: tiene ${linkedCount} KEY(s) asociadas.`);
  }
  ```

### B. KEY Header Edit & Typo Correction
- **Rule:** When updating a KEY's linked mailbox (`mailboxId`), the API updates both `mailboxId`, `email`, and snapshots the encrypted password.
- **Fields editable:** `mailboxId`, `email`, `password`, `accountStartDate`, `accountEndDate`, `billingCycle`, `costUsd`, `exchangeRateBs`, `costPrice`, `groupLabel`, `notes`.

### C. Existing KEY Migration & Advance Clearing
- **Transaction Steps:**
  1. Validate source account has the selected `payerDeviceIds`.
  2. Validate target account exists, is active, and has `availableSlots >= payerDeviceIds.length`.
  3. For each paying slot:
     - Find the first `AVAILABLE` slot in the target account.
     - Move customer information (`customerId`, `customerWhatsapp`, `customerName`, `pricePaid = 22`, `status = OCCUPIED`, `clientStartDate = now`).
     - In the **source account**: reset `prepaidRenewalAmount = null`, `prepaidRenewalAt = null`.
     - Record `GamingDeviceHistory` for traceability.
  4. Recalculate margins and available slots on both accounts.

---

## 2. API Endpoints & Contracts

### Endpoints
| Method | Path | Use Case | Auth / Roles |
| :--- | :--- | :--- | :--- |
| `PATCH` | `/api/v1/gaming/mailboxes/:id` | `UpdateGamingMailboxUseCase` | `JwtAuthGuard, RolesGuard (ADMIN)` |
| `DELETE` | `/api/v1/gaming/mailboxes/:id` | `DeleteGamingMailboxUseCase` | `JwtAuthGuard, RolesGuard (ADMIN)` |
| `PATCH` | `/api/v1/gaming/accounts/:id` | `UpdateGamingAccountUseCase` | `JwtAuthGuard, RolesGuard (ADMIN)` |
| `DELETE` | `/api/v1/gaming/accounts/:id` | `DeleteGamingAccountUseCase` | `JwtAuthGuard, RolesGuard (ADMIN)` |
| `POST` | `/api/v1/gaming/accounts/:id/migrate-existing` | `MigratePayersToExistingKeyUseCase` | `JwtAuthGuard, RolesGuard (ADMIN, OPERATOR)` |
| `GET` | `/api/v1/gaming/accounts` | `ListGamingAccountsUseCase` | Extended with multi-field search `q` |

---

## 3. Frontend Architecture (`apps/web`)

### A. Subnavigation (`apps/web/src/features/pgsharp/components/pgsharp-subnav.tsx`)
Updated tabs to include the Mailbox catalog:
`[ Mensual (/pgsharp/mensual) | Trimestral (/pgsharp/trimestral) | Renovaciones (/pgsharp/renovaciones) | Correos (/pgsharp/correos) ]`

### B. New Mailbox Catalog Page (`apps/web/src/app/admin/pgsharp/correos/page.tsx`)
- Uses `AdminShell` and `DataTable` / cards.
- Search input for email filtering.
- Action buttons: "Nuevo correo", "Editar", "Copiar contraseña", "Eliminar" (with confirmation dialog).

### C. KEY Detail Page Actions (`apps/web/src/app/admin/pgsharp/cuentas/[id]/page.tsx`)
- Header Action Menu:
  - **Editar KEY**: Modal to change Mailbox, dates, cost snapshot, notes.
  - **Eliminar KEY**: Dialog confirming deletion if vacant.

### D. Dual-Mode Migration Page (`apps/web/src/app/admin/pgsharp/cuentas/[id]/migrar/page.tsx`)
- Mode selector:
  - Radio/Tabs: **"Crear nueva KEY"** (default) vs **"Mudar a KEY existente"**.
- In **"Mudar a KEY existente"**:
  - Reusable `KeySearchSelect` component displaying:
    - KEY License ID
    - Associated Gmail
    - Available slots count (e.g. "2 slots libres")
    - Expiration date
  - One-click migration triggering `useMigratePayersToExistingKey`.

### E. Multi-Field Search
- `SearchDialog` (`⌘K`): Queries backend with full customer/phone/key/email matching.
- List views filter by `customerName`, `customerWhatsapp`, `pgsharpKey`, and `email`.
