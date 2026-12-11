import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { createApiResponse, type ApiResponse } from '../dto/index.js';
import { RESPONSE_CODES } from '../constants/index.js';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    const request = context.switchToHttp().getRequest<Request>();
    return next
      .handle()
      .pipe(
        map(
          (data) =>
            createApiResponse(
              RESPONSE_CODES.SUCCESS.code,
              RESPONSE_CODES.SUCCESS.message,
              data,
              request.url,
            ),
        ),
      );
  }
}
