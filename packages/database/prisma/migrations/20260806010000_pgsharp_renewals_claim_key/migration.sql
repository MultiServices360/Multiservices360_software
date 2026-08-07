-- Sale.claimId (ID de reclamos)
ALTER TABLE "sales" ADD COLUMN IF NOT EXISTS "claim_id" TEXT;

UPDATE "sales"
SET "claim_id" = gen_random_uuid()::text
WHERE "claim_id" IS NULL;

ALTER TABLE "sales" ALTER COLUMN "claim_id" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "sales_claim_id_key" ON "sales"("claim_id");
CREATE INDEX IF NOT EXISTS "sales_claim_id_idx" ON "sales"("claim_id");

-- Sync account_id toward pgsharp_key when safe
UPDATE "gaming_accounts" AS g
SET "account_id" = g."pgsharp_key"
WHERE g."account_id" <> g."pgsharp_key"
  AND NOT EXISTS (
    SELECT 1
    FROM "gaming_accounts" AS o
    WHERE o."account_id" = g."pgsharp_key"
      AND o."id" <> g."id"
  );

-- Unique KEY + board indexes
CREATE UNIQUE INDEX IF NOT EXISTS "gaming_accounts_pgsharp_key_key"
  ON "gaming_accounts"("pgsharp_key");

CREATE INDEX IF NOT EXISTS "gaming_accounts_account_end_date_idx"
  ON "gaming_accounts"("account_end_date");

CREATE INDEX IF NOT EXISTS "gaming_accounts_email_idx"
  ON "gaming_accounts"("email");
