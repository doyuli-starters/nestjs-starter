import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ZodValidationException } from 'nestjs-zod';
import { ZodError } from 'zod';
import { ERROR_CODES } from '../constants/index.js';
import { createApiResponse } from '../dto/index.js';
import { isObject } from '../utils/index.js';

@Catch()
export class AllExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    const responseBody = isObject(exceptionResponse) ? exceptionResponse : null;
    const code =
      typeof responseBody?.code === 'number' && responseBody.code !== 0
        ? responseBody.code
        : this.mapStatusCode(status);

    const zodError =
      exception instanceof ZodValidationException
        ? exception.getZodError()
        : undefined;
    const details =
      zodError instanceof ZodError
        ? zodError.issues.map(({ message }) => message)
        : responseBody?.message ?? exceptionResponse;
    const fallbackMessage =
      exception instanceof HttpException
        ? exception.message
        : ERROR_CODES.SYSTEM.INTERNAL_ERROR.message;
    const message = Array.isArray(details)
      ? details.join('; ')
      : typeof details === 'string' && details
        ? details
        : fallbackMessage;

    const stack = exception instanceof Error ? exception.stack : undefined;
    this.logger.error(`[${request.requestId}] ${message}`, stack);

    const errorResponse = {
      ...createApiResponse(code, message, null, request.url),
      ...(process.env.NODE_ENV !== 'production' && stack && { stack }),
    };

    response.status(status).json(errorResponse);
  }

  private mapStatusCode(status: number): number {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return ERROR_CODES.VALIDATION.INVALID_INPUT.code;
      case HttpStatus.UNAUTHORIZED:
        return ERROR_CODES.AUTH.UNAUTHORIZED.code;
      case HttpStatus.NOT_FOUND:
        return ERROR_CODES.COMMON.NOT_FOUND.code;
      case HttpStatus.REQUEST_TIMEOUT:
        return ERROR_CODES.COMMON.REQUEST_TIMEOUT.code;
      case HttpStatus.INTERNAL_SERVER_ERROR:
        return ERROR_CODES.SYSTEM.INTERNAL_ERROR.code;
      default:
        return status;
    }
  }
}
