/**
 * Domain errors for the customers module.
 * `httpStatus` is read by AllExceptionsFilter without coupling domain to NestJS.
 */
export class CustomerNotFoundError extends Error {
  readonly httpStatus = 404 as const;

  constructor(id: string) {
    super(`No se encontró el cliente ${id}`);
    this.name = 'CustomerNotFoundError';
  }
}

export class CustomerUsernameTakenError extends Error {
  readonly httpStatus = 409 as const;

  constructor(username: string) {
    super(`El usuario @${username} ya pertenece a otro cliente`);
    this.name = 'CustomerUsernameTakenError';
  }
}

export class CustomerWhatsappTakenError extends Error {
  readonly httpStatus = 409 as const;

  constructor(ownerLabel: string) {
    super(
      `Ese WhatsApp ya está registrado para el cliente ${ownerLabel}. Buscalo en Clientes y editalo para asignarle usuario`,
    );
    this.name = 'CustomerWhatsappTakenError';
  }
}
