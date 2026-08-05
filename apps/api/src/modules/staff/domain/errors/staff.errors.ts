/**
 * Domain errors for the staff module.
 * `httpStatus` is read by AllExceptionsFilter without coupling domain to NestJS.
 */
export class StaffAlreadyExistsError extends Error {
  readonly httpStatus = 409 as const;

  constructor(field: 'correo electrónico' | 'usuario' | 'whatsapp') {
    super(`Ya existe un miembro del staff con ese ${field}`);
    this.name = 'StaffAlreadyExistsError';
  }
}

export class StaffNotFoundError extends Error {
  readonly httpStatus = 404 as const;

  constructor(id: string) {
    super(`No se encontró el staff con id ${id}`);
    this.name = 'StaffNotFoundError';
  }
}
