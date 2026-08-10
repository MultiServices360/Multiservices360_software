-- AlterEnum
CREATE TYPE "GamingBillingCycle" AS ENUM ('MONTHLY', 'QUARTERLY');

-- AlterTable
ALTER TABLE "gaming_accounts"
ADD COLUMN "billing_cycle" "GamingBillingCycle" NOT NULL DEFAULT 'MONTHLY';

-- CreateIndex
CREATE INDEX "gaming_accounts_billing_cycle_idx" ON "gaming_accounts"("billing_cycle");
