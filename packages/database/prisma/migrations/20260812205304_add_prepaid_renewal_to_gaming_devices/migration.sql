-- AlterTable
ALTER TABLE "gaming_devices" ADD COLUMN     "prepaid_renewal_amount" DECIMAL(65,30),
ADD COLUMN     "prepaid_renewal_at" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "gaming_accounts_pgsharp_key_idx" ON "gaming_accounts"("pgsharp_key");
