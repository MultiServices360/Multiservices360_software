-- AlterEnum
ALTER TYPE "ProductCategory" ADD VALUE 'PLATFORM';

-- CreateEnum
CREATE TYPE "PlatformFamily" AS ENUM ('STREAMING', 'AI', 'DESIGN', 'VIDEO', 'AUTOMATION');

-- CreateEnum
CREATE TYPE "PlatformSupplierKind" AS ENUM ('MARKETPLACE', 'SELF_OPERATED');

-- CreateEnum
CREATE TYPE "PlatformOrderStatus" AS ENUM ('ACTIVE', 'FAILED', 'REFUNDED');

-- CreateTable
CREATE TABLE "platform_suppliers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "PlatformSupplierKind" NOT NULL,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "platform_suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform_skus" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "family" "PlatformFamily" NOT NULL,
    "name" TEXT NOT NULL,
    "screen_count" INTEGER,
    "default_duration_days" INTEGER NOT NULL DEFAULT 30,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "platform_skus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform_offers" (
    "id" TEXT NOT NULL,
    "supplier_id" TEXT NOT NULL,
    "sku_id" TEXT NOT NULL,
    "reference_cost_bs" DECIMAL(12,2) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "platform_offers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform_orders" (
    "id" TEXT NOT NULL,
    "sku_id" TEXT NOT NULL,
    "supplier_id" TEXT NOT NULL,
    "sale_id" TEXT NOT NULL,
    "sold_by_user_id" TEXT NOT NULL,
    "customer_id" TEXT,
    "whatsapp" TEXT,
    "supplier_transaction_ref" TEXT NOT NULL,
    "starts_at" DATE NOT NULL,
    "duration_days" INTEGER NOT NULL,
    "cost_bs" DECIMAL(12,2) NOT NULL,
    "sale_price_bs" DECIMAL(12,2) NOT NULL,
    "status" "PlatformOrderStatus" NOT NULL DEFAULT 'ACTIVE',
    "refund_expense_id" TEXT,
    "refund_as_of" DATE,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "platform_orders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "platform_suppliers_is_active_idx" ON "platform_suppliers"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "platform_skus_product_id_key" ON "platform_skus"("product_id");

-- CreateIndex
CREATE INDEX "platform_skus_family_is_active_idx" ON "platform_skus"("family", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "platform_offers_supplier_id_sku_id_key" ON "platform_offers"("supplier_id", "sku_id");

-- CreateIndex
CREATE INDEX "platform_offers_sku_id_is_active_idx" ON "platform_offers"("sku_id", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "platform_orders_sale_id_key" ON "platform_orders"("sale_id");

-- CreateIndex
CREATE UNIQUE INDEX "platform_orders_supplier_transaction_ref_key" ON "platform_orders"("supplier_transaction_ref");

-- CreateIndex
CREATE UNIQUE INDEX "platform_orders_refund_expense_id_key" ON "platform_orders"("refund_expense_id");

-- CreateIndex
CREATE INDEX "platform_orders_status_created_at_idx" ON "platform_orders"("status", "created_at");

-- CreateIndex
CREATE INDEX "platform_orders_starts_at_idx" ON "platform_orders"("starts_at");

-- CreateIndex
CREATE INDEX "platform_orders_whatsapp_idx" ON "platform_orders"("whatsapp");

-- CreateIndex
CREATE INDEX "platform_orders_sku_id_idx" ON "platform_orders"("sku_id");

-- CreateIndex
CREATE INDEX "platform_orders_supplier_id_idx" ON "platform_orders"("supplier_id");

-- AddForeignKey
ALTER TABLE "platform_skus" ADD CONSTRAINT "platform_skus_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_offers" ADD CONSTRAINT "platform_offers_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "platform_suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_offers" ADD CONSTRAINT "platform_offers_sku_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "platform_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_orders" ADD CONSTRAINT "platform_orders_sku_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "platform_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_orders" ADD CONSTRAINT "platform_orders_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "platform_suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_orders" ADD CONSTRAINT "platform_orders_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_orders" ADD CONSTRAINT "platform_orders_sold_by_user_id_fkey" FOREIGN KEY ("sold_by_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_orders" ADD CONSTRAINT "platform_orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_orders" ADD CONSTRAINT "platform_orders_refund_expense_id_fkey" FOREIGN KEY ("refund_expense_id") REFERENCES "expenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
