import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { USER_ROLES } from '@ms360/shared';

import {
  cashflowSummaryQuerySchema,
  createExpenseSchema,
  listExpensesQuerySchema,
  setStartingBalanceSchema,
  updateExpenseSchema,
  type CashflowSummaryQueryDto,
  type CreateExpenseDto,
  type ListExpensesQueryDto,
  type SetStartingBalanceDto,
  type UpdateExpenseDto,
} from '../dto';

import { ZodValidationPipe } from '../../../../core/pipes';
import { Roles } from '../../../auth/interface/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../auth/interface/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/interface/guards/roles.guard';
import { CreateExpenseUseCase } from '../../application/use-cases/create-expense.use-case';
import { DeleteExpenseUseCase } from '../../application/use-cases/delete-expense.use-case';
import { GetCashflowSummaryUseCase } from '../../application/use-cases/get-cashflow-summary.use-case';
import { ListExpensesUseCase } from '../../application/use-cases/list-expenses.use-case';
import { SetStartingBalanceUseCase } from '../../application/use-cases/set-starting-balance.use-case';
import { UpdateExpenseUseCase } from '../../application/use-cases/update-expense.use-case';
import { FinanceResponseMapper } from '../mappers/finance.response-mapper';

@Controller('finance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FinanceController {
  constructor(
    private readonly getCashflowSummaryUseCase: GetCashflowSummaryUseCase,
    private readonly setStartingBalanceUseCase: SetStartingBalanceUseCase,
    private readonly listExpensesUseCase: ListExpensesUseCase,
    private readonly createExpenseUseCase: CreateExpenseUseCase,
    private readonly updateExpenseUseCase: UpdateExpenseUseCase,
    private readonly deleteExpenseUseCase: DeleteExpenseUseCase,
  ) {}

  @Get('summary')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async getSummary(
    @Query(new ZodValidationPipe(cashflowSummaryQuerySchema))
    query: CashflowSummaryQueryDto,
  ) {
    const summary = await this.getCashflowSummaryUseCase.execute(
      query.year,
      query.month,
    );
    return FinanceResponseMapper.toCashflowSummaryResponse(summary);
  }

  @Post('starting-balance')
  @Roles(USER_ROLES.ADMIN)
  async setStartingBalance(
    @Body(new ZodValidationPipe(setStartingBalanceSchema))
    dto: SetStartingBalanceDto,
  ) {
    const period = await this.setStartingBalanceUseCase.execute(dto);
    return FinanceResponseMapper.toCashPeriodResponse(period);
  }

  @Get('expenses')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async listExpenses(
    @Query(new ZodValidationPipe(listExpensesQuerySchema))
    query: ListExpensesQueryDto,
  ) {
    const data = await this.listExpensesUseCase.execute(query);
    return FinanceResponseMapper.toListExpensesResponse(data);
  }

  @Post('expenses')
  @Roles(USER_ROLES.ADMIN)
  async createExpense(
    @Body(new ZodValidationPipe(createExpenseSchema))
    dto: CreateExpenseDto,
  ) {
    const expense = await this.createExpenseUseCase.execute(dto);
    return FinanceResponseMapper.toExpenseResponse(expense);
  }

  @Patch('expenses/:id')
  @Roles(USER_ROLES.ADMIN)
  async updateExpense(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateExpenseSchema))
    dto: UpdateExpenseDto,
  ) {
    const expense = await this.updateExpenseUseCase.execute(id, dto);
    return FinanceResponseMapper.toExpenseResponse(expense);
  }

  @Delete('expenses/:id')
  @Roles(USER_ROLES.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteExpense(@Param('id') id: string): Promise<void> {
    await this.deleteExpenseUseCase.execute(id);
  }
}
