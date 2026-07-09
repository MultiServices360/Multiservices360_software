-- CreateEnum
CREATE TYPE "ProductCategory" AS ENUM ('GAMING', 'TOPUP');

-- CreateEnum
CREATE TYPE "SlotStatus" AS ENUM ('AVAILABLE', 'OCCUPIED');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "GamingAccountSlotModel" AS ENUM ('SHARED_EXPIRY', 'INDEPENDENT');

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "ProductCategory" NOT NULL,
    "platform" TEXT NOT NULL,
    "cost_price" DECIMAL(65,30) NOT NULL,
    "sale_price" DECIMAL(65,30) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales" (
    "id" TEXT NOT NULL,
    "customer_id" TEXT,
    "product_id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unit_cost_price" DECIMAL(65,30) NOT NULL,
    "unit_sale_price" DECIMAL(65,30) NOT NULL,
    "total_cost" DECIMAL(65,30) NOT NULL,
    "total_revenue" DECIMAL(65,30) NOT NULL,
    "profit" DECIMAL(65,30) NOT NULL,
    "notes" TEXT,
    "sold_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "expenses" (
    "id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "amount" DECIMAL(65,30) NOT NULL,
    "platform" TEXT,
    "expense_date" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "expenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "whatsapp" TEXT,
    "email" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gaming_accounts" (
    "id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "pgsharp_key" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "group_label" TEXT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "max_devices" INTEGER NOT NULL DEFAULT 3,
    "account_start_date" TIMESTAMP(3) NOT NULL,
    "account_end_date" TIMESTAMP(3) NOT NULL,
    "cost_price" DECIMAL(65,30) NOT NULL,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gaming_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gaming_devices" (
    "id" TEXT NOT NULL,
    "gaming_account_id" TEXT NOT NULL,
    "customer_id" TEXT,
    "customer_whatsapp" TEXT,
    "device_label" TEXT NOT NULL,
    "status" "SlotStatus" NOT NULL DEFAULT 'AVAILABLE',
    "client_start_date" TIMESTAMP(3),
    "price_paid" DECIMAL(65,30),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gaming_devices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gaming_device_history" (
    "id" TEXT NOT NULL,
    "device_id" TEXT NOT NULL,
    "customer_whatsapp" TEXT,
    "account_end_date" TIMESTAMP(3) NOT NULL,
    "client_start_date" TIMESTAMP(3) NOT NULL,
    "client_end_date" TIMESTAMP(3),
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "price_paid" DECIMAL(65,30),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "gaming_device_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topup_stock" (
    "id" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "units_bought" INTEGER NOT NULL,
    "unit_cost_price" DECIMAL(65,30) NOT NULL,
    "unit_sale_price" DECIMAL(65,30) NOT NULL,
    "total_cost" DECIMAL(65,30) NOT NULL,
    "units_available" INTEGER NOT NULL,
    "purchase_date" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topup_stock_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "gaming_accounts_account_id_key" ON "gaming_accounts"("account_id");

-- CreateIndex
CREATE INDEX "gaming_accounts_account_id_idx" ON "gaming_accounts"("account_id");

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gaming_devices" ADD CONSTRAINT "gaming_devices_gaming_account_id_fkey" FOREIGN KEY ("gaming_account_id") REFERENCES "gaming_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gaming_devices" ADD CONSTRAINT "gaming_devices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gaming_device_history" ADD CONSTRAINT "gaming_device_history_device_id_fkey" FOREIGN KEY ("device_id") REFERENCES "gaming_devices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
