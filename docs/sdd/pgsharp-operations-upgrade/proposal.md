# Proposal: PGSharp Operations Upgrade & Gaming Mailbox Management

## Intent

Enhance the PGSharp operations suite to address real-world daily friction:
1. **Full Gaming Mailbox Management**: A dedicated catalog module to list, create, edit credentials/notes, and delete Gmail accounts (with protection against deleting mailboxes that have active KEYs).
2. **KEY Header Operations (Edit & Delete)**: Ability to reassign the Gmail account of a KEY (fixing typos without re-creating), update KEY metadata, or delete an erroneous/empty KEY.
3. **Dual-Mode Slot Migration (New KEY vs Existing KEY)**: Support migrating selected slots either to a newly created KEY or directly into an existing active KEY that has available slots, with reusable searchable selectors (DRY).
4. **Automatic Advance/Prepaid Cleaning on Migration**: Automatically clear prepaid renewal amounts on the source slot once migrated.
5. **Universal Multi-Field Search**: Enable fast search by Client Name, Phone/WhatsApp number, KEY License string, and Gmail address across global search (`⌘K`) and list tables.

---

## Scope

### In Scope
- **Gaming Mailbox Catalog (`/pgsharp/correos`)**:
  - Dedicated page following project design system (AdminShell, listing cards/grid, search, pagination).
  - Create, view credentials (email, password, notes), edit, and delete mailboxes.
  - Deletion safety guard: block deletion if the mailbox is linked to active KEYs (show clear relational error).
- **KEY Header Operations (`/pgsharp/cuentas/:id`)**:
  - Edit KEY dialog/page: change linked Gmail mailbox, adjust expiry date, or update notes.
  - Delete KEY action: available when all slots are vacant/available or expired.
- **Dual-Mode Migration (`/pgsharp/cuentas/:id/migrar`)**:
  - Mode A: **Create New KEY** (current flow with purchase cost, FX rate, dates, mailbox selector).
  - Mode B: **Migrate to Existing KEY** (searchable select showing active KEYs with available slots, remaining slots count, and expiry date).
  - Advance cleanup: upon migration, the source slot's `prepaidRenewalAmount` is cleared to `null` and its status updated cleanly.
- **Multi-Field Search**:
  - Extend backend list filters and full-text matching to include:
    - Customer Name (`GamingAccountSlot.customerName`)
    - WhatsApp / Phone (`GamingAccountSlot.customerWhatsapp`)
    - KEY String (`GamingAccount.pgsharpKey`)
    - Mailbox Email (`GamingMailbox.email` / `GamingAccount.email`)
  - Universal search in `⌘K` global search bar and PGSharp tables.

### Out of Scope
- Direct integration with Google/Gmail API (credentials are stored as operational inventory).
- Automated payment gateway webhooks (payments remain operator-recorded).

---

## Capabilities

### New Capabilities
- `gaming-mailbox-crud`: Dedicated administration page and backend CRUD for reusable Gmail accounts.
- `pgsharp-key-edit-delete`: Operations to modify KEY metadata/mailbox links and remove erroneous KEYs.
- `pgsharp-migrate-existing`: Capability to route paying slots into existing active KEYs with free capacity.

### Modified Capabilities
- `pgsharp-migration-flow`: Dual-mode UI (New vs Existing) and automatic advance cleanup.
- `pgsharp-search`: Multi-field filter query across customer name, phone, KEY, and email.

---

## Business & Operational Rules

1. **Mailbox Relational Integrity**:
   - A `GamingMailbox` cannot be deleted if `GamingAccount.count({ where: { mailboxId } }) > 0`.
   - UI warns: *"Este correo tiene X KEYs asociadas. Reasigna o elimina las KEYs antes de borrar este correo."*

2. **KEY Header Edit & Typo Correction**:
   - Changing the linked mailbox on a KEY automatically updates `GamingAccount.mailboxId` and `GamingAccount.email`.
   - Slots and customer assignments remain intact.

3. **Existing KEY Migration Allocation**:
   - When migrating $N$ selected slots to an Existing KEY, the target KEY must have at least $N$ available slots.
   - Slots in the target KEY are filled in order (Slot 1, Slot 2, Slot 3).
   - The source slot in the old KEY has its `prepaidRenewalAmount` reset to `null` to avoid ghost debt/credit records.

4. **Multi-Field Search Matching**:
   - Search terms match case-insensitively and ignore phone formatting characters (`+`, spaces, dashes).

---

## Domain & API Deltas

| Area | Change | Detail |
| :--- | :--- | :--- |
| **API** | `DELETE /api/v1/gaming/mailboxes/:id` | Validates zero active accounts before deletion |
| **API** | `PATCH /api/v1/gaming/mailboxes/:id` | Update email, password, notes |
| **API** | `PATCH /api/v1/gaming/accounts/:id` | Update mailbox link, dates, notes |
| **API** | `DELETE /api/v1/gaming/accounts/:id` | Delete KEY (soft/hard depending on slots status) |
| **API** | `POST /api/v1/gaming/accounts/:id/migrate-existing` | Migrate slots into existing target `accountId` |
| **API** | `GET /api/v1/gaming/accounts` | Extend `q` param to search `customerName`, `customerWhatsapp`, `pgsharpKey`, `email` |
| **Web** | `/pgsharp/correos` | New full catalog page for Gmail mailboxes |
| **Web** | `/pgsharp/cuentas/:id/migrar` | Tabbed/Radio selector: "Nueva KEY" vs "KEY Existente" |
