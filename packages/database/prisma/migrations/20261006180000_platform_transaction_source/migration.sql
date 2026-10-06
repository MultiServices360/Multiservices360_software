-- CreateEnum
CREATE TYPE "PlatformTransactionSource" AS ENUM ('SUPPLIER', 'PERSONAL');

-- AlterTable
ALTER TABLE "platform_orders" ADD COLUMN "transaction_source" "PlatformTransactionSource" NOT NULL DEFAULT 'SUPPLIER';
