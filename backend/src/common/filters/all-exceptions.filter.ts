import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

export interface ApiErrorBody {
  statusCode: number;
  message: string;
  errors?: string[];
  data?: unknown;
  path: string;
  timestamp: string;
}

/** Gives every error response the same shape and hides internal details. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Something went wrong. Please try again.';
    let errors: string[] | undefined;
    let data: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'object') data = (body as { data?: unknown }).data;
      const raw =
        typeof body === 'string' ? body : (body as { message?: string | string[] }).message;
      if (Array.isArray(raw)) {
        errors = raw;
        message = 'Validation failed';
      } else {
        message = raw ?? exception.message;
      }
    } else {
      // Log the error type and stack only; request bodies and headers may hold secrets.
      const error = exception instanceof Error ? exception : new Error('Non-error thrown');
      this.logger.error(`${request.method} ${request.path} failed: ${error.name}`, error.stack);
    }

    const payload: ApiErrorBody = {
      statusCode: status,
      message,
      ...(errors && { errors }),
      ...(data !== undefined && { data }),
      path: request.path,
      timestamp: new Date().toISOString(),
    };
    response.status(status).json(payload);
  }
}
