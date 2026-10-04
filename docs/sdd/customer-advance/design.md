# Design: Customer advance balance

## Schema

`Customer`:

- `advanceBalance Decimal @default(0) @map("advance_balance")`
- `advanceUpdatedAt DateTime? @map("advance_updated_at")`

Migration SQL also moves device prepaid → customer and nulls device prepaid columns.

## API

- `POST /customers/:id/advance` `{ amount }` — add credit
- `POST /customers/:id/advance/clear` — set balance to 0 (correction, no Sale)
- List query `advanceFilter=all|with|without`
- Profile/list include `advanceBalance`, `advanceUpdatedAt`
- Device response includes `customerAdvanceBalance` (from related customer) for chips
- Device `setPrepaid` / `unsetPrepaid` deprecated: redirect to customer advance when possible, or return 410-style business error directing operators to Clientes

## Assign / migrate

On `assignSlot` after resolving customer: `consumed = min(pricePaid, advanceBalance)`; decrement balance; create Sale with full `pricePaid` (cobro). Same idea when migrate creates sales for payers — prefer profile balance over device prepaid.

## UI

- Clientes profile: register / clear advance
- List filter + badge
- Assign form: prefill price from `advanceBalance`
- PGSharp cards/table: chip from `customerAdvanceBalance`; remove slot prepaid dialogs
- Copy reminder template for expiring KEY without advance
