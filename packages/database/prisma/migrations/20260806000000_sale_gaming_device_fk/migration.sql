-- AlterTable
ALTER TABLE "sales" ADD COLUMN "gaming_device_id" TEXT;

-- CreateIndex
CREATE INDEX "sales_gaming_device_id_idx" ON "sales"("gaming_device_id");

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_gaming_device_id_fkey" FOREIGN KEY ("gaming_device_id") REFERENCES "gaming_devices"("id") ON DELETE SET NULL ON UPDATE CASCADE;
