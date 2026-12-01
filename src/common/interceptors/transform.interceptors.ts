import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorators.js';

export interface Response<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  Response<T>
> {
  constructor(private reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => {
        const ctx = context.switchToHttp();
        const response = ctx.getResponse();
        const meta = this.reflector.get<{
          message: string;
          statusCode?: number;
        }>(RESPONSE_MESSAGE_KEY, context.getHandler());

        const message = meta?.message || 'Success';

        let statusCode = response.statusCode;
        if (meta?.statusCode) {
          statusCode = meta.statusCode;
          response.status(statusCode);
        }

        return {
          statusCode,
          success: statusCode >= 200 && statusCode < 300,
          message,
          data: data !== undefined ? data : null,
        };
      }),
    );
  }
}
