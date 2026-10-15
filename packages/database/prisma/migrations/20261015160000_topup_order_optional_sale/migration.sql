-- A saved Top-Up can wait for payment. Existing sales keep their sale_id.
ALTER TABLE "topup_orders" ALTER COLUMN "sale_id" DROP NOT NULL;

ALTER TABLE "topup_orders" ADD COLUMN "customer_id" TEXT;

CREATE INDEX "topup_orders_customer_id_idx" ON "topup_orders"("customer_id");

ALTER TABLE "topup_orders" ADD CONSTRAINT "topup_orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
