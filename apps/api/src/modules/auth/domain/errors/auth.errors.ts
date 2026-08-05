export class AuthDomainError extends Error {
  constructor(
    message: string,
    readonly httpStatus: number,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidCredentialsError extends AuthDomainError {
  constructor() {
    super('Credenciales inválidas', 401);
  }
}

export class EmailNotVerifiedError extends AuthDomainError {
  constructor() {
    super('Debés verificar tu correo antes de iniciar sesión', 403);
  }
}

export class InactiveStaffError extends AuthDomainError {
  constructor() {
    super('Tu cuenta está desactivada', 403);
  }
}

export class InvalidOrExpiredTokenError extends AuthDomainError {
  constructor() {
    super('El enlace es inválido o expiró', 400);
  }
}

export class InvalidCurrentPasswordError extends AuthDomainError {
  constructor() {
    super('La contraseña actual es incorrecta', 400);
  }
}
