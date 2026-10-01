-- AlterTable
ALTER TABLE "customers" ADD COLUMN "username" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "customers_username_key" ON "customers"("username");

-- CreateIndex
CREATE INDEX "customers_whatsapp_idx" ON "customers"("whatsapp");
