# pgsharp-key-identity Specification

## Purpose

Define KEY (`pgsharpKey`) as the primary operational identity for PGSharp accounts, with Gmail as a shared credential across many KEYs, and align dual identifiers from Phase 1+2.

## Requirements

### Requirement: KEY is unique primary identity

Each `GamingAccount` MUST represent exactly one PGSharp KEY. `pgsharpKey` MUST be unique across all gaming accounts. Operators MUST identify and manage renewals primarily by KEY, not by internal cuid or Gmail alone.

#### Scenario: Duplicate KEY rejected

- GIVEN an existing account with KEY `127AAB90-D3F6-49E5-9C97-D51CF97425EC`
- WHEN an operator tries to create another account with the same KEY
- THEN the system MUST reject the create with a clear Spanish error

#### Scenario: Board lists by KEY

- GIVEN multiple KEYs sharing one Gmail
- WHEN the renewals board or account list is shown
- THEN each row MUST be one KEY with its own `accountEndDate` and slots

---

### Requirement: Gmail shared across KEYs

The same Gmail `email` (and decrypted password credential) MAY be reused on many KEYs. Grouping/filtering by email MUST be supported for operator convenience. SHARED_EXPIRY semantics MUST remain KEY-level: one `accountEndDate` per KEY, not per customer.

#### Scenario: Two KEYs same Gmail different end dates

- GIVEN Gmail `ops@example.com` on KEY-A ending day 10 and KEY-B ending day 20
- WHEN either KEY is viewed
- THEN each MUST keep its own end date and slots
- AND both MUST show the same email

---

### Requirement: Align accountId with pgsharpKey

The system MUST stop treating `accountId` and `pgsharpKey` as independent dual identities. On create and migrate, `accountId` MUST equal `pgsharpKey` (or `accountId` MUST be deprecated in favor of unique `pgsharpKey` only). Existing rows MUST be backfilled so `accountId = pgsharpKey` where safe. Indexes MUST support lookup by `pgsharpKey`, `accountEndDate`, and `email`.

#### Scenario: New KEY create syncs identifiers

- GIVEN an operator creates a KEY `AAA…`
- WHEN the account is persisted
- THEN `pgsharpKey` MUST be `AAA…` and unique
- AND `accountId` MUST equal `pgsharpKey` (or be absent if deprecated)

#### Scenario: Lookup prefers KEY

- GIVEN a KEY stored as both historically mismatched ids (after backfill aligned)
- WHEN search uses the KEY string
- THEN exactly one account MUST resolve

---

### Requirement: Same WhatsApp across KEYs over time

The same customer WhatsApp MUST be allowed on multiple KEYs over time (and historically). Uniqueness of WhatsApp across all devices MUST NOT be enforced.

#### Scenario: Phone on successive KEYs

- GIVEN `+591 78671099` already on an expired KEY
- WHEN the operator assigns the same WhatsApp to a slot on a new KEY
- THEN assign MUST succeed
