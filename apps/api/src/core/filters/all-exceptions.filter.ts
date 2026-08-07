import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

type DomainHttpError = Error & { httpStatus: number };

function isDomainHttpError(exception: unknown): exception is DomainHttpError {
  return (
    exception instanceof Error &&
    'httpStatus' in exception &&
    typeof (exception as DomainHttpError).httpStatus === 'number'
  );
}

/** Flatten Nest HttpException.getResponse() into a user-facing string. */
function normalizeMessage(raw: unknown): string {
  if (typeof raw === 'string' && raw.trim()) {
    return raw;
  }

  if (Array.isArray(raw)) {
    const parts = raw.filter((item): item is string => typeof item === 'string');
    if (parts.length > 0) {
      return parts.join('; ');
    }
  }

  if (typeof raw === 'object' && raw !== null && 'message' in raw) {
    return normalizeMessage((raw as { message: unknown }).message);
  }

  return 'Error interno';
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: string;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = normalizeMessage(exception.getResponse());
    } else if (isDomainHttpError(exception)) {
      status = exception.httpStatus;
      message = exception.message;
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Error interno del servidor';
    }

    this.logger.error(
      `${request.method} ${request.url} → ${status}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });
  }
}
