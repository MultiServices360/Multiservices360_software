import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CreateExpenseUseCase } from './application/use-cases/create-expense.use-case';
import { DeleteExpenseUseCase } from './application/use-cases/delete-expense.use-case';
import { GetCashflowSummaryUseCase } from './application/use-cases/get-cashflow-summary.use-case';
import { ListExpensesUseCase } from './application/use-cases/list-expenses.use-case';
import { SetStartingBalanceUseCase } from './application/use-cases/set-starting-balance.use-case';
import { UpdateExpenseUseCase } from './application/use-cases/update-expense.use-case';
import { FinanceRepository } from './domain/repositories/finance.repository';
import { PrismaFinanceRepository } from './infrastructure/persistence/prisma-finance.repository';
import { FinanceController } from './interface/controllers/finance.controller';

@Module({
  imports: [forwardRef(() => AuthModule)],
  controllers: [FinanceController],
  providers: [
    GetCashflowSummaryUseCase,
    SetStartingBalanceUseCase,
    CreateExpenseUseCase,
    UpdateExpenseUseCase,
    DeleteExpenseUseCase,
    ListExpensesUseCase,
    {
      provide: FinanceRepository,
      useClass: PrismaFinanceRepository,
    },
  ],
  exports: [FinanceRepository, GetCashflowSummaryUseCase],
})
export class FinanceModule {}
