-- AlterEnum
ALTER TYPE "ProductCategory" ADD VALUE 'TOPUP';

-- CreateEnum
CREATE TYPE "TopUpSupplierKind" AS ENUM ('MARKETPLACE', 'SELF_OPERATED');

-- CreateEnum
CREATE TYPE "TopUpSkuKind" AS ENUM ('POKECOINS', 'BATTLE_PASS', 'POKEMON_STORAGE', 'ITEM_BAG', 'EVENT_TICKET', 'OTHER');

-- CreateEnum
CREATE TYPE "TopUpOrderStatus" AS ENUM ('PENDING', 'DELIVERED', 'FAILED');

-- CreateTable
CREATE TABLE "topup_suppliers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "TopUpSupplierKind" NOT NULL,
    "region_code" TEXT,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topup_suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topup_skus" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "kind" "TopUpSkuKind" NOT NULL,
    "name" TEXT NOT NULL,
    "base_units" INTEGER NOT NULL,
    "bonus_units" INTEGER NOT NULL DEFAULT 0,
    "official_usd_hint" DECIMAL(65,30),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topup_skus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topup_offers" (
    "id" TEXT NOT NULL,
    "supplier_id" TEXT NOT NULL,
    "sku_id" TEXT NOT NULL,
    "cost_usd" DECIMAL(65,30) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topup_offers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topup_orders" (
    "id" TEXT NOT NULL,
    "sku_id" TEXT NOT NULL,
    "supplier_id" TEXT NOT NULL,
    "sale_id" TEXT NOT NULL,
    "sold_by_user_id" TEXT NOT NULL,
    "customer_whatsapp" TEXT NOT NULL,
    "trainer_nickname" TEXT,
    "ptc_username" TEXT,
    "cost_usd" DECIMAL(65,30) NOT NULL,
    "fx_rate_bs" DECIMAL(65,30) NOT NULL,
    "cost_bs" DECIMAL(65,30) NOT NULL,
    "sale_price_bs" DECIMAL(65,30) NOT NULL,
    "status" "TopUpOrderStatus" NOT NULL DEFAULT 'DELIVERED',
    "payment_label" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topup_orders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "topup_suppliers_is_active_idx" ON "topup_suppliers"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "topup_skus_product_id_key" ON "topup_skus"("product_id");

-- CreateIndex
CREATE INDEX "topup_skus_kind_is_active_idx" ON "topup_skus"("kind", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "topup_offers_supplier_id_sku_id_key" ON "topup_offers"("supplier_id", "sku_id");

-- CreateIndex
CREATE INDEX "topup_offers_sku_id_is_active_idx" ON "topup_offers"("sku_id", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "topup_orders_sale_id_key" ON "topup_orders"("sale_id");

-- CreateIndex
CREATE INDEX "topup_orders_status_created_at_idx" ON "topup_orders"("status", "created_at");

-- CreateIndex
CREATE INDEX "topup_orders_customer_whatsapp_idx" ON "topup_orders"("customer_whatsapp");

-- CreateIndex
CREATE INDEX "topup_orders_sku_id_idx" ON "topup_orders"("sku_id");

-- CreateIndex
CREATE INDEX "topup_orders_supplier_id_idx" ON "topup_orders"("supplier_id");

-- AddForeignKey
ALTER TABLE "topup_skus" ADD CONSTRAINT "topup_skus_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topup_offers" ADD CONSTRAINT "topup_offers_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "topup_suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topup_offers" ADD CONSTRAINT "topup_offers_sku_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "topup_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topup_orders" ADD CONSTRAINT "topup_orders_sku_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "topup_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topup_orders" ADD CONSTRAINT "topup_orders_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "topup_suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topup_orders" ADD CONSTRAINT "topup_orders_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topup_orders" ADD CONSTRAINT "topup_orders_sold_by_user_id_fkey" FOREIGN KEY ("sold_by_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
