-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'SENT', 'DELIVERED', 'READ', 'FAILED');

-- CreateTable
CREATE TABLE "renewal_notification_logs" (
    "id" TEXT NOT NULL,
    "gaming_device_id" TEXT NOT NULL,
    "gaming_account_id" TEXT NOT NULL,
    "recipient_phone" TEXT NOT NULL,
    "account_end_date" TIMESTAMP(3) NOT NULL,
    "amount_bs" DECIMAL(10,2) NOT NULL,
    "message_content" TEXT NOT NULL,
    "provider_msg_id" TEXT,
    "status" "NotificationStatus" NOT NULL DEFAULT 'SENT',
    "error_message" TEXT,
    "sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "delivered_at" TIMESTAMP(3),
    "read_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "renewal_notification_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "renewal_notification_logs_gaming_device_id_idx" ON "renewal_notification_logs"("gaming_device_id");

-- CreateIndex
CREATE INDEX "renewal_notification_logs_gaming_account_id_idx" ON "renewal_notification_logs"("gaming_account_id");

-- CreateIndex
CREATE INDEX "renewal_notification_logs_account_end_date_idx" ON "renewal_notification_logs"("account_end_date");

-- CreateIndex
CREATE UNIQUE INDEX "renewal_notification_logs_gaming_device_id_account_end_date_key" ON "renewal_notification_logs"("gaming_device_id", "account_end_date");

-- AddForeignKey
ALTER TABLE "renewal_notification_logs" ADD CONSTRAINT "renewal_notification_logs_gaming_device_id_fkey" FOREIGN KEY ("gaming_device_id") REFERENCES "gaming_devices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "renewal_notification_logs" ADD CONSTRAINT "renewal_notification_logs_gaming_account_id_fkey" FOREIGN KEY ("gaming_account_id") REFERENCES "gaming_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
