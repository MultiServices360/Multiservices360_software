# Delta for pgsharp-sales

Baseline: Phase 1+2 assign creates a `Sale` linked to `gamingDeviceId` with cost/revenue/profit snapshots from product + `pricePaid`. No `claimId`. No KEY-level claim search. Assign response exposes `saleId` only.

## ADDED Requirements

### Requirement: Unique claimId on every slot sale

Each sale created by gaming slot assign (and by renew re-delivery when a new claim is issued) MUST receive a system-generated `claimId` that is globally unique and MUST NEVER be reused. `claimId` MUST be persisted on `Sale` and returned in assign/renew responses.

#### Scenario: Assign emits claimId

- GIVEN an AVAILABLE slot and valid assign payload
- WHEN assign succeeds
- THEN the Sale MUST store a new `claimId`
- AND the response MUST include that `claimId` (in addition to sale id)

#### Scenario: claimId never reused

- GIVEN any previously issued claimId
- WHEN a later assign or renew issues another claim
- THEN the new claimId MUST differ from all existing claimIds

---

### Requirement: Sale links device and KEY

Each gaming Sale MUST remain linked to the sold `GamingDevice` and MUST be resolvable to the parent KEY (`pgsharpKey` / gaming account) for lookup and templates.

#### Scenario: Resolve sale to KEY

- GIVEN a Sale with claimId for a device on KEY `127AAB90-…`
- WHEN lookup runs by claimId
- THEN the KEY `127AAB90-…` and device WhatsApp MUST be returned

---

### Requirement: WhatsApp template uses sale claimId

Post-assign UI MUST offer copyable Spanish WhatsApp text that includes KEY, dates, duration, and the Sale’s `claimId`. Auto-send MUST NOT occur.

#### Scenario: Template fields present

- GIVEN a completed assign with claimId
- WHEN the operator opens the copy template
- THEN the text MUST include the KEY, account end date, and claimId

## MODIFIED Requirements

### Requirement: Assign slot creates sale with claim and KEY context

Assigning an AVAILABLE gaming slot MUST create an immutable Sale snapshot (unit cost/sale, totals, profit), mark the device occupied with WhatsApp and `pricePaid`, write history, and attach unique `claimId`. Same WhatsApp on another KEY MUST remain allowed.
(Previously: Sale without claimId; success message showed saleId only.)

#### Scenario: Happy-path assign

- GIVEN AVAILABLE device on KEY with costPrice 66
- WHEN assign with WhatsApp `+591 71200401` and pricePaid 22
- THEN device MUST become occupied
- AND Sale MUST record revenue/cost snapshots and unique claimId
- AND template data for that KEY MUST be available

#### Scenario: Cannot assign non-AVAILABLE slot

- GIVEN a device already OCCUPIED
- WHEN assign is attempted
- THEN the system MUST reject without creating a Sale or claimId

## REMOVED Requirements

None.
