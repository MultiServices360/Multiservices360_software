-- AlterEnum
ALTER TYPE "TopUpSkuKind" ADD VALUE 'GO_PASS_DELUXE';

-- DropForeignKey
ALTER TABLE "platform_orders" DROP CONSTRAINT "platform_orders_customer_id_fkey";

-- DropForeignKey
ALTER TABLE "platform_orders" DROP CONSTRAINT "platform_orders_refund_expense_id_fkey";

-- DropForeignKey
ALTER TABLE "topup_orders" DROP CONSTRAINT "topup_orders_sale_id_fkey";

-- AddForeignKey
ALTER TABLE "topup_orders" ADD CONSTRAINT "topup_orders_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_orders" ADD CONSTRAINT "platform_orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_orders" ADD CONSTRAINT "platform_orders_refund_expense_id_fkey" FOREIGN KEY ("refund_expense_id") REFERENCES "expenses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
