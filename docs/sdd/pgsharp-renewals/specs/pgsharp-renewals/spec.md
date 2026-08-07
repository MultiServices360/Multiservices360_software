# pgsharp-renewals Specification

## Purpose

KEY-centric renewals board and workflows: classify KEYs by expiry, fully renew the same KEY, or partially migrate paying customers to a new KEY without extending the old KEY. Includes empty-slot warnings, claimId delivery, WhatsApp template copy, and margin in Bs.

## Requirements

### Requirement: Renewals board by expiry band

The system MUST present a renewals board that groups KEYs into **expiring soon**, **expired**, and **active**. Expiring soon MUST mean `accountEndDate` is within the next **4 calendar days** (inclusive of today through end of day +4). Expired MUST mean `accountEndDate` is before now. Active MUST mean not expired and not expiring soon. The board MUST surface KEYs whose slots include at least one `AVAILABLE` with a visible empty-slot warning.

#### Scenario: KEY within 4 days appears in expiring soon

- GIVEN a KEY with `accountEndDate` 3 days from now and at least one occupied slot
- WHEN the operator opens the renewals board
- THEN that KEY MUST appear in the expiring-soon group
- AND MUST NOT appear only under active

#### Scenario: Metrics window is 4 days not 7

- GIVEN gaming metrics previously used a 7-day window
- WHEN renewals metrics or board counts are computed
- THEN expiring-soon MUST use **4 days**

#### Scenario: Empty slot warning on example KEY

- GIVEN KEY `127AAB90-D3F6-49E5-9C97-D51CF97425EC` ending ~05 Sep with WhatsApps `+591 71200401` and `+591 75113570` and one `AVAILABLE` slot
- WHEN the KEY is shown on the board or detail
- THEN the UI MUST warn that one slot remains pending to sell

---

### Requirement: Full renew extends same KEY by calendar month

When **every occupied** slot on a KEY is marked as renewing, the system MUST offer an explicit full-renew action (e.g. “Renovar KEY”). On confirm, the system MUST keep the **same** `pgsharpKey`, MUST suggest a new `accountEndDate` equal to previous end **+ 1 calendar month** (same day-of-month; if that day does not exist in the target month, clamp to the last day of that month), and MUST allow the operator to edit the suggested date before applying. Full renew MUST NOT create a new KEY.

#### Scenario: All three slots renew

- GIVEN a KEY with 3 occupied slots, all marked renewing
- WHEN the operator confirms full renew without editing the date
- THEN `pgsharpKey` MUST remain unchanged
- AND `accountEndDate` MUST move +1 calendar month (same day-of-month or EOM clamp)
- AND non-renew paths MUST NOT be required

#### Scenario: January 31 clamps in February

- GIVEN a KEY ending 31 Jan
- WHEN full renew suggests the next end date
- THEN the suggested date MUST be the last day of February for that year
- AND the operator MAY override it

#### Scenario: Full renew blocked unless all occupied renew

- GIVEN a KEY with 2 occupied and 1 AVAILABLE, and only 1 occupied marked renewing
- WHEN the operator attempts full renew
- THEN the system MUST reject full renew
- AND MUST direct the operator to the partial-migrate path

---

### Requirement: Partial renew migrates payers to a new KEY

When fewer than all occupied slots renew, the system MUST NOT extend the old KEY’s `accountEndDate`. The system MUST create a **new** KEY for paying customers only, move only those WhatsApps/slots onto the new KEY, and leave non-payers on the old KEY until the original end date (after which they lose access). Soft guidance SHOULD note that operators often buy a new KEY when ~2 customers have paid (~44 Bs) and MAY warn about remaining AVAILABLE slots on either KEY.

#### Scenario: One of two payers renews on Key1

- GIVEN Key1 with 2 occupied slots where only 1 is marked renewing
- WHEN the operator completes partial renew
- THEN a new KEY MUST be created for the payer
- AND Key1 `accountEndDate` MUST remain unchanged
- AND the non-payer MUST stay on Key1

#### Scenario: Two renew from Key2, one does not

- GIVEN Key2 with 3 occupied where 2 renew
- WHEN partial migrate completes
- THEN only the 2 payers MUST appear on the new KEY
- AND Key2 MUST NOT receive an end-date extension

#### Scenario: Soft buy timing when two paid

- GIVEN a KEY nearing expiry with 2 occupied renewing and 1 AVAILABLE or non-renewing
- WHEN the operator opens the partial-renew flow
- THEN the UI SHOULD show soft guidance that buying a KEY with ~2 paid (~44 Bs) is typical
- AND SHOULD warn about remaining AVAILABLE slots if any

---

### Requirement: Lookup by KEY or claimId

The system MUST allow operators to search renewals/complaints by exact or prefix match on `pgsharpKey` or by unique `claimId`. Results MUST identify the KEY, slot/WhatsApp, and sale/claim context.

#### Scenario: Find by claimId after assign

- GIVEN a sale with claimId `CLM-…` for a slot on KEY `127AAB90-…`
- WHEN the operator searches that claimId
- THEN the matching KEY and slot MUST be returned

#### Scenario: Find by KEY string

- GIVEN KEY `127AAB90-D3F6-49E5-9C97-D51CF97425EC`
- WHEN the operator searches that KEY
- THEN the KEY detail (slots, end date, claims) MUST be reachable from results

---

### Requirement: WhatsApp delivery template copy

After slot assign or renew delivery, the system MUST provide copyable WhatsApp template text including KEY, start/end dates, duration hint, and unique `claimId`. The system MUST NOT auto-send WhatsApp messages.

#### Scenario: Copy template after assign

- GIVEN a successful slot assign that produced a claimId
- WHEN the operator views the delivery panel
- THEN a Spanish WhatsApp template MUST be shown with KEY, dates, and claimId
- AND a copy action MUST be available
- AND no message MUST be sent automatically

---

### Requirement: Margin in Bs on KEY

For each KEY the system MUST show `costPrice` (operator-entered, typically ~66 Bs), sum of occupied-slot `pricePaid` as revenue (typically ~22 Bs per slot), and profit = revenue − cost. Amounts MUST be in Bs with no FX conversion. If revenue &lt; cost, the system SHOULD warn but MUST NOT hard-block renew or create.

#### Scenario: Three slots at 22 with cost 66

- GIVEN costPrice 66 Bs and three occupied slots each pricePaid 22 Bs
- WHEN KEY margin is displayed
- THEN revenue MUST be 66, cost 66, profit ~0–6 Bs per operator math shown consistently as sum(pricePaid) − costPrice

#### Scenario: Underfunded KEY warns

- GIVEN costPrice 66 and only one slot sold at 22
- WHEN margin is shown
- THEN a soft warning MUST indicate revenue &lt; cost
- AND create/renew actions MUST still be allowed
