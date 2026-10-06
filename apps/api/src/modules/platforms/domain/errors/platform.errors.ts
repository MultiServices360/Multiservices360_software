import { HttpException, HttpStatus } from '@nestjs/common';

export class PlatformSupplierNotFoundError extends HttpException {
  constructor(id: string) {
    super(`No se encontró el proveedor ${id}`, HttpStatus.NOT_FOUND);
  }
}

export class PlatformSkuNotFoundError extends HttpException {
  constructor(id: string) {
    super(`No se encontró el producto ${id}`, HttpStatus.NOT_FOUND);
  }
}

export class PlatformOfferNotFoundError extends HttpException {
  constructor(id: string) {
    super(`No se encontró la oferta ${id}`, HttpStatus.NOT_FOUND);
  }
}

export class PlatformOrderNotFoundError extends HttpException {
  constructor(id: string) {
    super(`No se encontró el pedido ${id}`, HttpStatus.NOT_FOUND);
  }
}

export class PlatformCustomerNotFoundError extends HttpException {
  constructor(id: string) {
    super(`No se encontró el cliente ${id}`, HttpStatus.NOT_FOUND);
  }
}

export class PlatformOfferConflictError extends HttpException {
  constructor() {
    super(
      'Ya existe una oferta de este proveedor para ese producto',
      HttpStatus.CONFLICT,
    );
  }
}

export class PlatformTransactionConflictError extends HttpException {
  constructor() {
    super(
      'Ese número de transacción del proveedor ya está registrado',
      HttpStatus.CONFLICT,
    );
  }
}

export class PlatformInactiveCatalogError extends HttpException {
  constructor() {
    super('El producto o el proveedor está inactivo', HttpStatus.BAD_REQUEST);
  }
}

export class PlatformAlreadyRefundedError extends HttpException {
  constructor() {
    super('Este pedido ya tiene un reembolso registrado', HttpStatus.CONFLICT);
  }
}

export class PlatformCannotFailError extends HttpException {
  constructor() {
    super(
      'Un pedido reembolsado no se puede marcar como fallido',
      HttpStatus.CONFLICT,
    );
  }
}
