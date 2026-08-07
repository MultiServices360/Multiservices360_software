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

export class ProductNotFoundError extends Error {
  readonly httpStatus = 404 as const;

  constructor(id: string) {
    super(`No se encontró el producto con id ${id}`);
    this.name = 'ProductNotFoundError';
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
