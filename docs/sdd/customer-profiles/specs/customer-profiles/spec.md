# customer-profiles Specification

## Purpose

Operator-managed customer accounts identified by a unique usuario, reusable when assigning PGSharp slots, with purchase statistics per customer.

## Requirements

### Requirement: Usuario is unique and normalized

The system MUST store an optional `username` per customer. When provided it MUST be trimmed, stripped of a leading `@`, lowercased, and match `^[a-z0-9._]{3,30}$`. Two customers MUST NOT share a username.

#### Scenario: Normalize on create

- GIVEN the operator types `@JuanPogo `
- WHEN the customer is saved
- THEN username MUST be stored as `juanpogo`

#### Scenario: Duplicate rejected

- GIVEN a customer with username `juanpogo`
- WHEN another customer is created or edited with `juanpogo`
- THEN the system MUST reject with a conflict and a Spanish message

---

### Requirement: Create customer requires WhatsApp

Creating a customer in the module MUST require usuario, name, and a valid E.164 WhatsApp. Notes MAY be added. If another customer already has that WhatsApp, the system MUST reject and name the existing customer.

#### Scenario: Happy create

- GIVEN usuario `juanpogo`, name Juan, WhatsApp `+591 71200401`
- WHEN the operator saves
- THEN a customer MUST exist with WhatsApp `+59171200401`

#### Scenario: WhatsApp already used

- GIVEN an existing customer with `+59171200401`
- WHEN a new customer is created with the same number
- THEN the system MUST reject pointing to the existing customer

---

### Requirement: Search customers

`GET /customers` MUST paginate server-side and MAY filter by `q` and by with/without usuario. `q` MUST match usuario, name, or WhatsApp (case-insensitive contains; digits-only input MUST also match numbers stored with `+`).

#### Scenario: Find by usuario

- GIVEN customer `juanpogo`
- WHEN searching `juanp`
- THEN that customer MUST appear

#### Scenario: Find by digits

- GIVEN WhatsApp `+59171200401`
- WHEN searching `71200401`
- THEN that customer MUST appear

---

### Requirement: Profile statistics

The profile MUST show purchases count, total spent (sum of `Sale.totalRevenue` in Bs), last purchase date, number of currently OCCUPIED slots, and the most recent purchases with the KEY they belong to. Statistics MUST come from existing `Sale` rows linked by `customerId`.

#### Scenario: Two purchases

- GIVEN two Sales of 22 Bs linked to the customer
- WHEN the profile opens
- THEN purchases MUST be 2 and total MUST be 44 Bs

#### Scenario: New customer without sales

- GIVEN a customer created in the module with no sales
- WHEN the profile opens
- THEN purchases MUST be 0, total 0, last purchase empty

---

### Requirement: Assign by picking a customer

When assigning a PGSharp slot the operator MAY pick an existing customer. Then the slot, history, and Sale MUST use that customer's id and WhatsApp. Without a pick, assign MUST behave as before (reuse or create customer by WhatsApp). If `customerUsername` is sent and the resolved customer has none, it MUST be set; if it belongs to another customer, assign MUST fail without creating a Sale.

#### Scenario: Repeat sale by usuario

- GIVEN customer `juanpogo` with WhatsApp `+59171200401`
- WHEN the operator picks them and confirms assign
- THEN the slot MUST store `+59171200401` and the Sale MUST link that customer

#### Scenario: First sale creates usuario

- GIVEN no customer for `+59175113570`
- WHEN assign is done manually with usuario `maria.go`
- THEN a customer MUST be created with that usuario

#### Scenario: Usuario taken during assign

- GIVEN `maria.go` belongs to another customer
- WHEN a manual assign sends `maria.go` for a different WhatsApp
- THEN assign MUST be rejected and no Sale created
