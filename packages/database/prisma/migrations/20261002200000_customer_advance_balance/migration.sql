-- Customer profile advance balance (adelanto).
-- Additive columns + one-time move of slot prepaid into customer balance.

ALTER TABLE "customers" ADD COLUMN "advance_balance" DECIMAL(12,2) NOT NULL DEFAULT 0;
ALTER TABLE "customers" ADD COLUMN "advance_updated_at" TIMESTAMP(3);

CREATE INDEX "customers_advance_balance_idx" ON "customers"("advance_balance");

-- Move GamingDevice prepaid marks onto the linked Customer (or WhatsApp match).
-- Do not create Sales — prepaid was never booked as Cobros QR.
WITH prepaid AS (
  SELECT
    d.id AS device_id,
    d.customer_id,
    d.customer_whatsapp,
    d.prepaid_renewal_amount AS amount
  FROM "gaming_devices" d
  WHERE d.prepaid_renewal_at IS NOT NULL
    AND d.prepaid_renewal_amount IS NOT NULL
    AND d.prepaid_renewal_amount > 0
),
resolved AS (
  SELECT
    p.device_id,
    p.amount,
    COALESCE(
      p.customer_id,
      (
        SELECT c.id
        FROM "customers" c
        WHERE p.customer_whatsapp IS NOT NULL
          AND c.whatsapp = p.customer_whatsapp
        ORDER BY c.created_at ASC
        LIMIT 1
      )
    ) AS customer_id
  FROM prepaid p
),
totals AS (
  SELECT customer_id, SUM(amount) AS total_amount
  FROM resolved
  WHERE customer_id IS NOT NULL
  GROUP BY customer_id
)
UPDATE "customers" c
SET
  "advance_balance" = c."advance_balance" + t.total_amount,
  "advance_updated_at" = CURRENT_TIMESTAMP
FROM totals t
WHERE c.id = t.customer_id;

UPDATE "gaming_devices"
SET
  "prepaid_renewal_amount" = NULL,
  "prepaid_renewal_at" = NULL
WHERE "prepaid_renewal_at" IS NOT NULL
   OR "prepaid_renewal_amount" IS NOT NULL;
