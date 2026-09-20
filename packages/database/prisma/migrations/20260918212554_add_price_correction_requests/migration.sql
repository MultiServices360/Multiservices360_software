-- CreateEnum
CREATE TYPE "PriceCorrectionStatus" AS ENUM ('PENDING', 'APPLIED', 'REJECTED');

-- CreateTable
CREATE TABLE "price_correction_requests" (
    "id" TEXT NOT NULL,
    "gaming_device_id" TEXT NOT NULL,
    "sale_id" TEXT NOT NULL,
    "requested_by_user_id" TEXT NOT NULL,
    "reviewed_by_user_id" TEXT,
    "current_price" DECIMAL(65,30) NOT NULL,
    "proposed_price" DECIMAL(65,30) NOT NULL,
    "reason" TEXT NOT NULL,
    "review_note" TEXT,
    "status" "PriceCorrectionStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_at" TIMESTAMP(3),

    CONSTRAINT "price_correction_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "price_correction_requests_status_idx" ON "price_correction_requests"("status");

-- CreateIndex
CREATE INDEX "price_correction_requests_gaming_device_id_status_idx" ON "price_correction_requests"("gaming_device_id", "status");

-- AddForeignKey
ALTER TABLE "price_correction_requests" ADD CONSTRAINT "price_correction_requests_gaming_device_id_fkey" FOREIGN KEY ("gaming_device_id") REFERENCES "gaming_devices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "price_correction_requests" ADD CONSTRAINT "price_correction_requests_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "price_correction_requests" ADD CONSTRAINT "price_correction_requests_requested_by_user_id_fkey" FOREIGN KEY ("requested_by_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "price_correction_requests" ADD CONSTRAINT "price_correction_requests_reviewed_by_user_id_fkey" FOREIGN KEY ("reviewed_by_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
