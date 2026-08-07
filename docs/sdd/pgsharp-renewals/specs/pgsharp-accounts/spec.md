# Delta for pgsharp-accounts

Baseline: Phase 1+2 gaming accounts — create/list/get account, assign AVAILABLE slot (Serializable), metrics with **7-day** expiring window, dual `accountId` (unique) + non-unique `pgsharpKey`, no renew/migrate, no claimId, no KEY margin panel, no empty-slot renewals warnings.

## ADDED Requirements

### Requirement: KEY margin summary on account detail

Account detail MUST show Bs margin: `costPrice`, sum of occupied `pricePaid` (revenue), and profit = revenue − costPrice. Suggested defaults (~66 cost / ~22 per slot) MAY prefill create/assign forms but MUST remain editable. No FX.

#### Scenario: Margin visible on detail

- GIVEN a KEY with costPrice 66 and two occupied slots at 22 each
- WHEN the operator opens account detail
- THEN revenue 44, cost 66, and negative/underfunded profit MUST be visible with a soft warning

---

### Requirement: Empty AVAILABLE slot warning

Wherever a KEY is shown with `status = AVAILABLE` slots remaining, the UI MUST warn that slots are pending to sell (including renewals board and detail).

#### Scenario: One of three free

- GIVEN maxDevices 3 with 2 OCCUPIED and 1 AVAILABLE
- WHEN the KEY is displayed
- THEN an empty-slot / pending-sale warning MUST appear

---

### Requirement: Full renew action on account

Account/KEY detail MUST expose an explicit full-renew control only when all occupied slots are selected as renewing. Applying it MUST extend the same KEY’s `accountEndDate` by +1 calendar month (editable suggestion; EOM clamp).

#### Scenario: Renovar KEY button

- GIVEN all occupied slots marked renewing
- WHEN the operator confirms “Renovar KEY”
- THEN the same KEY’s end date MUST update per calendar-month rule
- AND slot WhatsApps MUST remain on that KEY

---

### Requirement: Partial migrate to new KEY

Account/KEY detail MUST expose a partial-renew path that creates a new KEY, moves only paying occupied slots, and leaves the old KEY’s `accountEndDate` unchanged.

#### Scenario: Migrate two payers

- GIVEN three occupied slots; two marked renewing
- WHEN partial migrate completes with a new KEY UUID and cost
- THEN those two WhatsApps MUST be on the new KEY
- AND the third MUST remain on the old KEY with original end date

## MODIFIED Requirements

### Requirement: Expiring-soon metrics window

Gaming account metrics and list badges MUST treat “expiring soon” as within **4 days** of `accountEndDate`, not 7.
(Previously: `GetGamingMetricsUseCase` / repository used `getMetrics(7)` and UI labeled “Por vencer (7d)”.)

#### Scenario: Day-5 KEY is not expiring soon

- GIVEN a KEY ending in 5 days
- WHEN metrics and board bands are computed with a 4-day window
- THEN that KEY MUST count as active, not expiring soon

#### Scenario: Day-4 KEY is expiring soon

- GIVEN a KEY ending in 4 days
- WHEN metrics are computed
- THEN `accountsExpiringSoon` MUST include it

### Requirement: Account create uses KEY as primary unique id

Creating a gaming account MUST require a unique `pgsharpKey` and MUST align `accountId` with that KEY (see `pgsharp-key-identity`). Duplicate KEY MUST fail.
(Previously: uniqueness enforced on `accountId` only; `pgsharpKey` could collide.)

#### Scenario: Create with KEY only identity

- GIVEN no existing KEY `BBB…`
- WHEN create account supplies KEY `BBB…`, Gmail, dates, costPrice, maxDevices
- THEN the account MUST persist with unique KEY and matching accountId
- AND `maxDevices` AVAILABLE slots MUST be created

## REMOVED Requirements

None.
