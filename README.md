<div align="center">
  <img src="apps/web/src/assets/brand/ms360_logo.png" alt="MultiServices360 Logo" width="88" />
  <h1>MultiServices360</h1>
  <p>
    <strong>Full-Stack Operations, Shared License Lifecycle, Bank Cashflow Reconciliation &amp; WhatsApp Automation Platform</strong>
  </p>

  <p>
    <a href="#overview">Overview</a> •
    <a href="#product-showcase">Screenshots</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#core-modules">Modules</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#tech-stack">Tech Stack</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
    <img src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS 11" />
    <img src="https://img.shields.io/badge/Prisma-7.8-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma ORM 7" />
    <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Turborepo-2.10-EF4444?style=for-the-badge&logo=turborepo&logoColor=white" alt="Turborepo" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  </p>
</div>

<br />

<div align="center">
  <img src="docs/assets/screenshots/inicio.webp" alt="MultiServices360 Admin Dashboard Overview" width="100%" />
  <br />
  <sub><em>Live operations console: real-time slot occupancy, gross QR revenue vs. true net profit curves, and upcoming renewal alerts.</em></sub>
</div>

---

## Overview

**MultiServices360** is a production-grade SaaS monorepo built to centralize digital subscription operations: shared gaming licenses (**PGSharp**), in-game top-ups (**PokéCoins / Tickets / Go Pass**), and streaming/software platform seats (**Netflix, Spotify, ChatGPT, Canva**).

Instead of juggling spreadsheets and manual WhatsApp reminders, operators manage inventory, supplier COGS, multi-slot migrations, bank QR reconciliation, and automated customer renewals from a single auditable system.

### What Problems Does It Solve?

| Business Challenge | Engineered Solution |
| :--- | :--- |
| **Gross Revenue vs. Real Profit Blindness** | Separates **QR Gross Revenue** from supplier **COGS** (USD → Bs FX snapshots) and categorized **Expenses** to compute **Net Profit** and live **Projected Bank Balance**. |
| **Shared Multi-Slot License Tracking** | Enforces max 3 devices per `GamingAccount` with unified `accountEndDate`, atomic slot migrations (`AssignGamingSlotUseCase`), and immutable audit trails (`GamingDeviceHistory`). |
| **Manual Renewal Chasing & WhatsApp Bans** | Automates daily renewal reminders (`09:00 America/La_Paz`) via **Green-API** with **7-second anti-ban pacing**, **Spintax** message variation, and idempotency logs. |
| **Cross-App Contract Drift** | Shares end-to-end **Zod** schemas, constants, and pricing/template helpers through `@ms360/shared` so backend pipes and frontend clients validate identical payloads. |

---

## Product Showcase

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/screenshots/inicio.webp" alt="Executive Operations Dashboard" />
      <br />
      <strong>1. Executive Dashboard</strong>
      <br />
      <sub>Active slot capacity, monthly QR billing vs. net profit curves (Recharts), and 4-day renewal window telemetry.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/screenshots/finanzas.webp" alt="Cashflow & Live Bank Reconciliation" />
      <br />
      <strong>2. Cashflow &amp; Live Bank Reconciliation</strong>
      <br />
      <sub>Monthly <code>CashPeriod</code> ledger matching mobile banking QR balances against system sales, KEY purchases, orders, and expenses.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/screenshots/keys_screen.webp" alt="PGSharp Billing Plans Hub" />
      <br />
      <strong>3. PGSharp Billing Plans Hub</strong>
      <br />
      <sub>Plan-scoped entry point (Monthly $5 USD / Quarterly $15 USD) with direct access to Gmail mailboxes, renewals board, and global lookup.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/screenshots/keys_screen_2.webp" alt="Key Inventory & Per-License Margin Cards" />
      <br />
      <strong>4. License Inventory &amp; Per-KEY Margin</strong>
      <br />
      <sub>Grid/List persisted views displaying per-KEY supplier cost, collected revenue, live margin, expiration countdown, and 3-slot status.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/screenshots/staff.webp" alt="Staff Management & Real-Time Presence" />
      <br />
      <strong>5. Staff &amp; Real-Time Presence</strong>
      <br />
      <sub>Role-based staff management (Super Admin / Admin / Operator), live Socket.IO session status, email verification, and password/permission controls.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/screenshots/login.webp" alt="Secure Staff Sign In" />
      <br />
      <strong>6. Secure Authentication Portal</strong>
      <br />
      <sub>Clean sign-in flow backed by JWT access/refresh tokens in HTTP-only cookies, throttled endpoints, and email password recovery via Resend.</sub>
    </td>
  </tr>
</table>

---

## Architecture

The codebase is organized as a **Turborepo + pnpm** monorepo where the **NestJS** backend follows concentric **Clean Architecture** (`domain` → `application` → `infrastructure` → `interface`) and the **React 19** frontend uses feature-sliced modules backed by **TanStack Query** and **Zustand**.

```mermaid
flowchart LR
    subgraph Client["apps/web (React 19 + Vite)"]
        UI["Feature Views (Grid / List / Charts)"]
        TQ["TanStack Query + Zustand"]
        WSClient["Socket.IO Client"]
        UI --> TQ
        UI --> WSClient
    end

    subgraph Shared["packages/shared"]
        Zod["Zod Schemas & DTO Types"]
        Templates["WhatsApp Spintax & Rules"]
    end

    subgraph API["apps/api (NestJS 11 Clean Architecture)"]
        Ctrl["Controllers + ZodValidationPipe + RolesGuard"]
        UC["Single-Responsibility Use Cases"]
        Domain["Entities & Value Objects"]
        Repo["Prisma Repositories + Transactions"]
        Cron["Daily Cron Scheduler (09:00)"]
        WS["AuthEventsGateway (Socket.IO)"]

        Ctrl --> UC --> Domain
        UC --> Repo
        Cron --> UC
    end

    subgraph External["Infrastructure & Integrations"]
        DB[("PostgreSQL + Prisma 7")]
        Green["Green-API (WhatsApp REST)"]
        Mail["Resend Mailer"]
    end

    TQ <-->|"REST /api/v1 + HTTP-only Cookies"| Ctrl
    WSClient <-->|"Real-time Presence & Verification"| WS
    Client -.-> Shared
    API -.-> Shared
    Repo <--> DB
    API --> Green
    API --> Mail
```

### Monorepo Workspace Layout

```text
multiservices360_software/
├── apps/
│   ├── api/                 # NestJS 11 REST & WebSocket API (Clean Architecture)
│   └── web/                 # React 19 + Vite + Tailwind CSS v4 admin console
├── packages/
│   ├── database/            # Prisma 7 schema, PostgreSQL migrations & typed client (@ms360/database)
│   ├── shared/              # Shared Zod schemas, domain constants & utilities (@ms360/shared)
│   ├── eslint-config/       # Shared ESLint flat configs
│   └── typescript-config/   # Shared tsconfig presets
└── docs/
    ├── assets/screenshots/  # Repository showcase media
    └── sdd/                 # Spec-Driven Development records (proposal, design, spec, tasks)
```

---

## Core Modules

Every feature spans database persistence, Clean Architecture backend use cases, shared Zod validation, and responsive React views:

| Module | Backend (`apps/api/src/modules`) | Frontend (`apps/web/src/features`) | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **PGSharp** | `pgsharp` | `pgsharp` | Gmail mailbox catalog, 3-slot `GamingAccount` inventory, full/partial key migrations, server-side paginated renewals board (`sortBy=expiring_soon`), `claimId` lookup. |
| **Notifications** | `notifications` | `notifications` | Green-API WhatsApp integration, manual dialog dispatch, daily cron reminder job (`09:00 America/La_Paz`), webhook delivery receipts, 7s anti-ban delay. |
| **Finance** | `finance` | `finance` | Monthly `CashPeriod` starting balances, categorized `Expense` tracking, live bank QR reconciliation, real profit calculation, supervised `PriceCorrectionRequest` workflow. |
| **TopUps** | `topup` | `topup` | Pokémon GO currency & SKU bundle orders (`TopUpOrder`), multi-supplier comparison, paid/unpaid cashbook isolation. |
| **Platforms** | `platforms` | `platforms` | Streaming & productivity seats (`PlatformOrder`), plan expiration tracking, supplier cost accounting, inline customer assignment. |
| **Customers** | `customers` | `customers` | CRM directory by `@username` / WhatsApp, profile `advanceBalance` wallet consumed automatically on slot assignment. |
| **Auth & Staff** | `auth`, `staff` | `auth`, `staff` | JWT + refresh cookie sessions, `RolesGuard` (`ADMIN`, `OPERATOR`), rate limiting, Resend verification/reset flows, live Socket.IO status. |
| **Settings** | `settings` | `settings` | Dynamic USD/Bs exchange rate (`AppSettings`), default key costs, company configuration hub. |

<details>
<summary><strong>Deep Dive: Engineering Mechanics &amp; Safeguards</strong></summary>

1. **Live Bank Reconciliation Formula (`CashPeriod`)**:
   ```text
   Projected Bank Balance = Starting Balance + QR Sales Revenue - KEYs COGS - TopUp & Platform Supplier Costs - Operating Expenses
   ```
   Operators enter their live mobile banking balance to detect unlogged expenses or pending QR confirmations immediately (`Variance = Real Bank Balance - Projected Balance`).

2. **Anti-Ban WhatsApp Cadence (`notifications`)**:
   - Scheduled daily at `09:00 America/La_Paz` via `@nestjs/schedule`.
   - Enforces strict idempotency via unique `(gaming_device_id, account_end_date)` constraints in `RenewalNotificationLog`.
   - Applies a **7-second delay** between outbound queue items and dynamic **Spintax** templates to avoid repetitive message fingerprinting.

3. **Non-Destructive Database Discipline (`@ms360/database`)**:
   - Uses `Prisma 7` with `@prisma/adapter-pg` and `Serializable` transactions on slot assignments and migrations.
   - All schema evolutions are shipped as versioned SQL migrations under `packages/database/prisma/migrations/` with strict immutability on `GamingDeviceHistory` audit rows.

</details>

---

## Quick Start

> [!IMPORTANT]
> This workspace requires **Node.js >= 18**, **pnpm 11.13+**, and a running **PostgreSQL** instance.

### 1. Install Dependencies

```bash
git clone https://github.com/MultiServices360/Multiservices360_software.git
cd Multiservices360_software
pnpm install
```

### 2. Configure Environment Variables

Copy the templates and fill in your local PostgreSQL, JWT (32+ chars), encryption key, mailer, and optional Green-API credentials:

- **Database package**: create `packages/database/.env` from [`packages/database/.env.template`](packages/database/.env.template)
- **Backend API**: create `apps/api/.env` from [`apps/api/.env.template`](apps/api/.env.template)

<details>
<summary><strong>Required Environment Variables Reference</strong></summary>

| Variable | Package | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | `packages/database`, `apps/api` | PostgreSQL connection string (`DATABASE_SSL="true"` for pooled/cloud DBs) |
| `JWT_SECRET_KEY` / `JWT_REFRESH_SECRET_KEY` | `apps/api` | 32+ char secrets for access &amp; refresh JWTs |
| `ENCRYPTION_KEY` | `apps/api` | 32+ char AES key for encrypted mailbox credentials at rest |
| `FRONTEND_URL` / `CORS_ALLOWED_ORIGINS` | `apps/api` | Vite origin (`http://localhost:5173`) for CORS &amp; email links |
| `MAILER_API_KEY` / `MAILER_FROM_EMAIL` | `apps/api` | Resend API credentials for verification &amp; reset emails |
| `GREEN_API_*` | `apps/api` | Optional Green-API WhatsApp instance credentials &amp; webhook secret |

</details>

### 3. Build Shared Packages &amp; Migrate Database

```bash
# Build shared Zod contracts
pnpm --filter @ms360/shared build

# Generate Prisma Client & apply migrations
pnpm --filter @ms360/database db:generate
pnpm --filter @ms360/database db:migrate
```

### 4. Run Development Servers

```bash
# Starts apps/api (http://localhost:3000/api/v1) and apps/web (http://localhost:5173) via Turborepo
pnpm dev
```

### Useful Workspace Commands

```bash
pnpm check-types   # Static TypeScript verification across all workspaces
pnpm lint          # ESLint across monorepo packages
pnpm build         # Production build pipeline via Turborepo
pnpm format        # Prettier formatting across ts, tsx, and md files
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`apps/web`)** | React 19, TypeScript 5.9, Vite 7, Tailwind CSS v4, TanStack Query v5, Zustand v5, React Router v7, Recharts 3, Socket.IO Client, Zod 4 |
| **Backend (`apps/api`)** | Node.js, NestJS 11, Express 5, TypeScript 5.9, Socket.IO 4, `@nestjs/schedule`, `@nestjs/throttler`, `jose`, `bcryptjs`, Resend, Green-API |
| **Data &amp; Contracts** | Prisma ORM 7.8 (`@prisma/adapter-pg`), PostgreSQL, Zod 4 (`@ms360/shared`) |
| **Tooling &amp; Workflow** | Turborepo 2.10, `pnpm` Workspaces, ESLint 9, Prettier, Spec-Driven Development (`docs/sdd/`) |

---

<div align="center">
  <sub>Built with Clean Architecture &amp; strict TypeScript discipline for <strong>MultiServices360</strong>.</sub>
</div>
