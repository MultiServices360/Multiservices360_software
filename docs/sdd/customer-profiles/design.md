# Design: Customer profiles

## Technical Approach

Extend the existing `Customer` model with a nullable unique `username`. New hexagonal `customers` module (list, profile, create, update). PGSharp assign gains optional `customerId` / `customerUsername`. Web gets `/app/clientes` and a picker on the assign form.

```
Assign form ──GET /customers?q──→ CustomersController → ListCustomersUseCase → CustomerRepository
     │ pick
     ▼
POST /gaming/devices/:id/assign { customerId?, customerUsername?, customerName, customerWhatsapp }
     │
     ▼
PrismaGamingAccountRepository.assignSlot (Serializable tx)
     ├─ customerId → load customer, use its WhatsApp
     └─ else upsertCustomer(WhatsApp) + set usuario if free
     ▼
GamingDevice + History + Sale(customerId)
     ▼
GET /customers/:id → stats from Sale + OCCUPIED devices
```

## Architecture Decisions

| Decision | Options | Choice | Rationale |
|----------|---------|--------|-----------|
| Identity table | new CustomerProfile vs extend Customer | Extend `Customer` | Sales and devices already link to it |
| Identifier | usuario / code / both | Usuario only | What customers remember; future login handle; code addable later |
| WhatsApp unique | DB unique vs app check | App check on create/update | Legacy duplicates may exist in production |
| Stats location | repo vs use case | Repo returns raw aggregates; use case assembles profile | Keep business shape out of persistence |
| Errors | HttpException vs domain Error | Domain `Error` + `httpStatus` | AllExceptionsFilter already supports it; no Nest in domain |
| Assign contract | replace name/WhatsApp vs add fields | Add optional `customerId`, `customerUsername` | Old clients keep working |

## Data model

```prisma
model Customer {
  username String? @unique
  @@index([whatsapp])
}
```

Migration `20260929220000_add_customer_username`: `ADD COLUMN username`, unique index, whatsapp index. Applied with `migrate deploy` (Prisma Cloud advisory lock).

## API

`@Controller('customers')`, JWT + ADMIN|OPERATOR, `ZodValidationPipe`.

| Method | Path | Use case |
|--------|------|----------|
| GET | `/customers?page&pageSize&q&usernameFilter` | ListCustomers |
| GET | `/customers/:id` | GetCustomerProfile |
| POST | `/customers` | CreateCustomer |
| PATCH | `/customers/:id` | UpdateCustomer |

Assign: `assignGamingSlotSchema` + `customerId?` (string), `customerUsername?` (normalized usuario).

## Web

| Route | Page |
|-------|------|
| `/app/clientes` | list, PageToolbar, Todos / Con usuario / Sin usuario, grid + list, server pagination |
| `/app/clientes/nuevo` | create form page |
| `/app/clientes/:id` | profile KPIs + recent purchases |
| `/app/clientes/:id/editar` | edit form page |

Assign form: "Buscar cliente" (debounced `GET /customers`), selected card with "Cambiar", manual fields otherwise plus optional "Usuario (para la próxima compra)".

## Testing Strategy

| Layer | What | Approach |
|-------|------|----------|
| Unit | usuario normalization | Zod parse |
| Integration | duplicate usuario, WhatsApp in use, assign with customerId | Manual API + UI (no test runner in api yet) |
| E2E | first sale → repeat sale → profile stats | Browser after login |

## Open Questions

None for this slice.
