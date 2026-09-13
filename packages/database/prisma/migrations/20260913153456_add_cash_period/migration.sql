-- AlterTable
ALTER TABLE "expenses" ADD COLUMN     "cash_period_id" TEXT;

-- CreateTable
CREATE TABLE "cash_periods" (
    "id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "starting_balance" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "is_closed" BOOLEAN NOT NULL DEFAULT false,
    "closed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cash_periods_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cash_periods_year_month_key" ON "cash_periods"("year", "month");

-- CreateIndex
CREATE INDEX "expenses_cash_period_id_idx" ON "expenses"("cash_period_id");

-- CreateIndex
CREATE INDEX "expenses_expense_date_idx" ON "expenses"("expense_date");

-- AddForeignKey
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_cash_period_id_fkey" FOREIGN KEY ("cash_period_id") REFERENCES "cash_periods"("id") ON DELETE SET NULL ON UPDATE CASCADE;
