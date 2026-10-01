export class GamingAccountAlreadyExistsError extends Error {
  readonly httpStatus = 409 as const;

  constructor() {
    super('Ya existe una cuenta gaming con esa KEY de PGSharp');
    this.name = 'GamingAccountAlreadyExistsError';
  }
}

export class GamingAccountNotFoundError extends Error {
  readonly httpStatus = 404 as const;

  constructor(id: string) {
    super(`No se encontró la cuenta gaming con id ${id}`);
    this.name = 'GamingAccountNotFoundError';
  }
}

export class GamingDeviceNotFoundError extends Error {
  readonly httpStatus = 404 as const;

  constructor(id: string) {
    super(`No se encontró el slot con id ${id}`);
    this.name = 'GamingDeviceNotFoundError';
  }
}

export class GamingSlotNotAvailableError extends Error {
  readonly httpStatus = 409 as const;

  constructor() {
    super('El slot no está disponible para asignar');
    this.name = 'GamingSlotNotAvailableError';
  }
}

export class GamingSlotNotOccupiedError extends Error {
  readonly httpStatus = 409 as const;

  constructor() {
    super('El slot no está ocupado');
    this.name = 'GamingSlotNotOccupiedError';
  }
}

export class GamingSlotOccupiedError extends Error {
  readonly httpStatus = 409 as const;

  constructor() {
    super('No se puede eliminar un slot ocupado. Liberá el slot primero.');
    this.name = 'GamingSlotOccupiedError';
  }
}

export class GamingDeviceHasHistoryError extends Error {
  readonly httpStatus = 409 as const;

  constructor() {
    super('No se puede eliminar un slot con historial o ventas registradas');
    this.name = 'GamingDeviceHasHistoryError';
  }
}

export class GamingPrepaidRenewalActiveError extends Error {
  readonly httpStatus = 409 as const;

  constructor() {
    super(
      'El slot tiene una renovación adelantada registrada. Desmarcá el adelanto antes de liberar.',
    );
    this.name = 'GamingPrepaidRenewalActiveError';
  }
}

export class ProductNotFoundError extends Error {
  readonly httpStatus = 404 as const;

  constructor(id: string) {
    super(`No se encontró el producto con id ${id}`);
    this.name = 'ProductNotFoundError';
  }
}

export class AssignCustomerNotFoundError extends Error {
  readonly httpStatus = 404 as const;

  constructor(id: string) {
    super(`No se encontró el cliente con id ${id}`);
    this.name = 'AssignCustomerNotFoundError';
  }
}

export class AssignCustomerUsernameTakenError extends Error {
  readonly httpStatus = 409 as const;

  constructor(username: string) {
    super(`El usuario @${username} ya pertenece a otro cliente`);
    this.name = 'AssignCustomerUsernameTakenError';
  }
}

export class RenewRequiresAllOccupiedError extends Error {
  readonly httpStatus = 400 as const;

  constructor() {
    super(
      'Para renovar la misma KEY deben renovar todos los slots ocupados. Si no, usá migrar a una KEY nueva.',
    );
    this.name = 'RenewRequiresAllOccupiedError';
  }
}

export class MigrateRequiresPartialPayersError extends Error {
  readonly httpStatus = 400 as const;

  constructor() {
    super(
      'Si renuevan todos los ocupados, usá Renovar KEY. Migrar es solo para renovación parcial.',
    );
    this.name = 'MigrateRequiresPartialPayersError';
  }
}

export class MigrateInvalidPayerError extends Error {
  readonly httpStatus = 400 as const;

  constructor() {
    super('Uno o más slots seleccionados no están ocupados en esta KEY');
    this.name = 'MigrateInvalidPayerError';
  }
}

export class ClaimLookupNotFoundError extends Error {
  readonly httpStatus = 404 as const;

  constructor(q: string) {
    super(`No se encontró KEY ni ID de reclamos para: ${q}`);
    this.name = 'ClaimLookupNotFoundError';
  }
}

export class InvalidRenewEndDateError extends Error {
  readonly httpStatus = 400 as const;

  constructor() {
    super('La fecha de fin debe ser posterior a la de inicio');
    this.name = 'InvalidRenewEndDateError';
  }
}

export class GamingMailboxNotFoundError extends Error {
  readonly httpStatus = 404 as const;

  constructor(id: string) {
    super(`No se encontró la cuenta Gmail con id ${id}`);
    this.name = 'GamingMailboxNotFoundError';
  }
}

export class GamingMailboxAlreadyExistsError extends Error {
  readonly httpStatus = 409 as const;

  constructor(email: string) {
    super(`Ya existe una cuenta Gmail registrada: ${email}`);
    this.name = 'GamingMailboxAlreadyExistsError';
  }
}

export class GamingMailboxCredentialsRequiredError extends Error {
  readonly httpStatus = 400 as const;

  constructor() {
    super(
      'Elegí una cuenta Gmail del catálogo o ingresá email y contraseña nuevos',
    );
    this.name = 'GamingMailboxCredentialsRequiredError';
  }
}

export class PriceCorrectionSaleNotFoundError extends Error {
  readonly httpStatus = 409 as const;

  constructor() {
    super('El slot no tiene una venta registrada para corregir el precio');
    this.name = 'PriceCorrectionSaleNotFoundError';
  }
}

export class PriceCorrectionAlreadyPendingError extends Error {
  readonly httpStatus = 409 as const;

  constructor() {
    super('Ya hay un informe de precio pendiente para este slot');
    this.name = 'PriceCorrectionAlreadyPendingError';
  }
}

export class PriceCorrectionUnchangedError extends Error {
  readonly httpStatus = 400 as const;

  constructor() {
    super('El precio propuesto es igual al precio actual');
    this.name = 'PriceCorrectionUnchangedError';
  }
}

export class PriceCorrectionNotFoundError extends Error {
  readonly httpStatus = 404 as const;

  constructor(id: string) {
    super(`No se encontró el informe de precio con id ${id}`);
    this.name = 'PriceCorrectionNotFoundError';
  }
}

export class PriceCorrectionNotPendingError extends Error {
  readonly httpStatus = 409 as const;

  constructor() {
    super('Este informe ya fue revisado');
    this.name = 'PriceCorrectionNotPendingError';
  }
}
