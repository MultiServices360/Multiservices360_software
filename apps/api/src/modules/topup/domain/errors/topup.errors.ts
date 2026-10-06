import { HttpException, HttpStatus } from '@nestjs/common';

export class TopUpSupplierNotFoundError extends HttpException {
  constructor(id: string) {
    super(`No se encontró el proveedor ${id}`, HttpStatus.NOT_FOUND);
  }
}

export class TopUpSkuNotFoundError extends HttpException {
  constructor(id: string) {
    super(`No se encontró el SKU ${id}`, HttpStatus.NOT_FOUND);
  }
}

export class TopUpOfferNotFoundError extends HttpException {
  constructor(id: string) {
    super(`No se encontró la oferta ${id}`, HttpStatus.NOT_FOUND);
  }
}

export class TopUpOfferConflictError extends HttpException {
  constructor() {
    super(
      'Ya existe una oferta de este proveedor para ese SKU',
      HttpStatus.CONFLICT,
    );
  }
}

export class TopUpCustomerNotFoundError extends HttpException {
  constructor() {
    super('No se encontró el cliente', HttpStatus.NOT_FOUND);
  }
}

export class TopUpInactiveCatalogError extends HttpException {
  constructor() {
    super(
      'El SKU o el proveedor está inactivo',
      HttpStatus.BAD_REQUEST,
    );
  }
}
