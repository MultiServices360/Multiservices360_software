# Tasks: PGSharp Operations Upgrade & Gaming Mailbox Management

## Batch 1: Shared Zod Schemas & Contracts (`packages/shared`)
- [ ] **Task 1.1**: Add `updateGamingMailboxSchema` and update `gamingMailboxResponseSchema` with `accountsCount`.
- [ ] **Task 1.2**: Add `updateGamingAccountSchema` supporting `mailboxId`, `accountStartDate`, `accountEndDate`, `costPrice`, etc.
- [ ] **Task 1.3**: Add `migratePayersToExistingKeySchema` (`targetAccountId`, `payerDeviceIds`, `productId`).
- [ ] **Task 1.4**: Extend `listGamingAccountsQuerySchema` to accept `q?: string` for multi-field search.

## Batch 2: Backend API Endpoints & Business Logic (`apps/api`)
- [ ] **Task 2.1**: Implement `UpdateGamingMailboxUseCase` and `DeleteGamingMailboxUseCase` (with relational conflict guard).
- [ ] **Task 2.2**: Implement `UpdateGamingAccountUseCase` (with mailbox credential snapshot) and `DeleteGamingAccountUseCase`.
- [ ] **Task 2.3**: Implement `MigratePayersToExistingKeyUseCase` and update `MigratePayersToNewKeyUseCase` to automatically clear `prepaidRenewalAmount` on source slots.
- [ ] **Task 2.4**: Update `ListGamingAccountsUseCase` and `LookupGamingUseCase` to perform multi-field matching (`customerName`, `customerWhatsapp`, `pgsharpKey`, `email`).
- [ ] **Task 2.5**: Bind new routes and use cases in `pgsharp.controller.ts` and `pgsharp.module.ts`.

## Batch 3: Frontend Features & UI (`apps/web`)
- [ ] **Task 3.1**: Add "Correos" tab in `pgsharp-subnav.tsx`.
- [ ] **Task 3.2**: Build `/admin/pgsharp/correos` page with full Mailbox CRUD (list, create, edit, delete dialog).
- [ ] **Task 3.3**: Add "Editar KEY" and "Eliminar KEY" actions in KEY detail page (`/admin/pgsharp/cuentas/[id]`).
- [ ] **Task 3.4**: Implement Dual-Mode UI in Migration Page (`/admin/pgsharp/cuentas/[id]/migrar`) with reusable `KeySearchSelect` for existing keys.
- [ ] **Task 3.5**: Integrate multi-field search in global `SearchDialog` (`⌘K`) and PGSharp table filters.

## Batch 4: Quality & Verification
- [ ] **Task 4.1**: Run `pnpm check-types` across monorepo to guarantee zero TypeScript regressions.
- [ ] **Task 4.2**: Verify end-to-end operations in browser.
