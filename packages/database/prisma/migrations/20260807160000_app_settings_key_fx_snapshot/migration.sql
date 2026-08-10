-- AlterTable
ALTER TABLE "gaming_accounts" ADD COLUMN "cost_usd" DECIMAL(65,30),
ADD COLUMN "exchange_rate_bs" DECIMAL(65,30);

-- CreateTable
CREATE TABLE "app_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "company_name" TEXT,
    "logo_url" TEXT,
    "usd_boliviano_rate" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "default_key_cost_usd" DECIMAL(65,30) NOT NULL DEFAULT 5,
    "default_slot_sale_price_bs" DECIMAL(65,30) NOT NULL DEFAULT 22,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "app_settings_pkey" PRIMARY KEY ("id")
);

-- Seed singleton row
INSERT INTO "app_settings" ("id", "usd_boliviano_rate", "default_key_cost_usd", "default_slot_sale_price_bs", "updated_at")
VALUES (1, 0, 5, 22, CURRENT_TIMESTAMP);
