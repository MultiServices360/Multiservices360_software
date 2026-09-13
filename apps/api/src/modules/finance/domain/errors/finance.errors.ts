import { HttpException, HttpStatus } from '@nestjs/common';

export class ExpenseNotFoundError extends HttpException {
  constructor(id: string) {
    super(`No se encontró el gasto con ID ${id}`, HttpStatus.NOT_FOUND);
  }
}

export class CashPeriodClosedError extends HttpException {
  constructor(year: number, month: number) {
    super(
      `El período de caja ${month}/${year} se encuentra cerrado`,
      HttpStatus.BAD_REQUEST,
    );
  }
}
