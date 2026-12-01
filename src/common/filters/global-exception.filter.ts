import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import { Request, Response } from 'express';
import { Prisma } from '../../generated/prisma/client.js';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal Server Error';

    const errorCode = exception?.code;
    const errorName = exception?.name;
    const meta = exception?.meta ?? {};

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as any).message || exception.message;
    } else if (
      exception instanceof Prisma.PrismaClientKnownRequestError ||
      (typeof errorCode === 'string' && /^P(10\d\d|20\d\d)$/.test(errorCode))
    ) {
      const mapped = this.handlePrismaKnownError(errorCode, meta);
      status = mapped.status;
      message = mapped.message;
    } else if (
      exception instanceof Prisma.PrismaClientValidationError ||
      errorName === 'PrismaClientValidationError'
    ) {
      status = HttpStatus.BAD_REQUEST;
      message =
        'Invalid query parameters or data types provided to the database request.';
      console.error('Prisma Validation Error:', exception.message);
    } else if (
      exception instanceof Prisma.PrismaClientInitializationError ||
      errorName === 'PrismaClientInitializationError'
    ) {
      status = HttpStatus.SERVICE_UNAVAILABLE;
      message =
        'Database connection could not be initialized. Please try again later.';
      console.error('Prisma Initialization Error:', exception);
    } else if (
      exception instanceof Prisma.PrismaClientUnknownRequestError ||
      errorName === 'PrismaClientUnknownRequestError'
    ) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'An unknown database engine error occurred.';
      console.error('Prisma Unknown Request Error:', exception);
    } else if (
      exception instanceof Prisma.PrismaClientRustPanicError ||
      errorName === 'PrismaClientRustPanicError'
    ) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Critical database engine failure.';
      console.error('Prisma Rust Panic Error:', exception);
    } else if (errorCode) {
      switch (errorCode) {
        case '23505':
          status = HttpStatus.CONFLICT;
          message =
            'A record with this unique value (e.g., email or username) already exists.';
          break;

        case '23503':
          status = HttpStatus.BAD_REQUEST;
          message =
            'The referenced relation does not exist or is locked by another record.';
          break;

        case '23502':
          status = HttpStatus.BAD_REQUEST;
          message = `Missing required field: '${exception.column || 'a mandatory column is null'}'.`;
          break;

        case '22P02':
          status = HttpStatus.BAD_REQUEST;
          message =
            'Invalid data format provided (e.g., malformed UUID or invalid numeric value).';
          break;

        case '23514':
          status = HttpStatus.BAD_REQUEST;
          message = 'Input data violates database check constraint criteria.';
          break;

        case '22001':
          status = HttpStatus.BAD_REQUEST;
          message = 'Value is too long for the target column limit.';
          break;

        default:
          console.error('Unhandled Database Error Code:', errorCode, exception);
          break;
      }
    } else {
      console.error('Unhandled Exception:', exception);
    }

    response.status(status).json({
      statusCode: status,
      success: false,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private handlePrismaKnownError(
    code: string,
    meta: Record<string, any>,
  ): { status: number; message: string } {
    switch (code) {
      // --- P1xxx: Connection & Environment Errors ---
      case 'P1000':
        return {
          status: HttpStatus.SERVICE_UNAVAILABLE,
          message:
            'Database authentication failed. Check database credentials.',
        };
      case 'P1001':
        return {
          status: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'Database server is unreachable.',
        };
      case 'P1002':
        return {
          status: HttpStatus.GATEWAY_TIMEOUT,
          message: 'Connection to the database server timed out.',
        };
      case 'P1003':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: `Database '${meta?.database_name ?? 'target'}' does not exist.`,
        };
      case 'P1008':
        return {
          status: HttpStatus.REQUEST_TIMEOUT,
          message: 'Database operation timed out.',
        };
      case 'P1009':
        return {
          status: HttpStatus.CONFLICT,
          message: `Database '${meta?.database_name ?? 'target'}' already exists.`,
        };
      case 'P1010':
        return {
          status: HttpStatus.FORBIDDEN,
          message: 'Database user was denied access to the database.',
        };
      case 'P1011':
        return {
          status: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'Error opening a TLS connection to the database.',
        };
      case 'P1012':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Prisma schema validation error.',
        };
      case 'P1013':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Invalid database connection string configuration.',
        };
      case 'P1014':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: `Underlying database model '${meta?.modelName ?? 'unknown'}' does not exist.`,
        };
      case 'P1015':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message:
            'Prisma schema uses features unsupported by the current database version.',
        };
      case 'P1016':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Incorrect number of parameters in raw database query.',
        };
      case 'P1017':
        return {
          status: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'Database server closed the connection.',
        };

      // --- P2xxx: Query Engine & Constraint Errors ---
      case 'P2000':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: `Value is too long for column '${meta?.column_name ?? 'field'}'.`,
        };
      case 'P2001':
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'The queried record does not exist.',
        };
      case 'P2002': {
        const target = Array.isArray(meta?.target)
          ? meta.target.join(', ')
          : meta?.target || 'field';
        return {
          status: HttpStatus.CONFLICT,
          message: `A record with this value already exists on: ${target}.`,
        };
      }
      case 'P2003':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: `Foreign key constraint failed on field '${meta?.field_name ?? 'relation'}'.`,
        };
      case 'P2004':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'A constraint failed on the database.',
        };
      case 'P2005':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: `Stored value '${meta?.field_value ?? ''}' is invalid for field '${meta?.field_name ?? 'field'}'.`,
        };
      case 'P2006':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: `Invalid value provided for field '${meta?.field_name ?? 'field'}'.`,
        };
      case 'P2007':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Data validation error on the database.',
        };
      case 'P2008':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Failed to parse database query.',
        };
      case 'P2009':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Failed to validate database query.',
        };
      case 'P2010':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Raw query failed.',
        };
      case 'P2011':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: `Null constraint violation on '${meta?.constraint ?? meta?.column_name ?? 'required field'}'.`,
        };
      case 'P2012':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: `Missing a required value at '${meta?.path ?? 'field'}'.`,
        };
      case 'P2013':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: `Missing required argument '${meta?.argument_name ?? 'argument'}' for field '${meta?.field_name ?? 'field'}'.`,
        };
      case 'P2014':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: `Change violates required relation '${meta?.relation_name ?? 'relation'}' between '${meta?.model_a_name ?? 'parent'}' and '${meta?.model_b_name ?? 'child'}'.`,
        };
      case 'P2015':
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'A related record could not be found.',
        };
      case 'P2016':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Query interpretation error.',
        };
      case 'P2017':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: `Records for relation '${meta?.relation_name ?? 'relation'}' are not connected.`,
        };
      case 'P2018':
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'Required connected records were not found.',
        };
      case 'P2019':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Input error in query.',
        };
      case 'P2020':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Value out of range for the target type.',
        };
      case 'P2021':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: `Table '${meta?.table ?? 'unknown'}' does not exist in the database.`,
        };
      case 'P2022':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: `Column '${meta?.column ?? 'unknown'}' does not exist in the database.`,
        };
      case 'P2023':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Inconsistent column data in database.',
        };
      case 'P2024':
        return {
          status: HttpStatus.SERVICE_UNAVAILABLE,
          message:
            'Timed out fetching a new connection from the connection pool.',
        };
      case 'P2025':
        return {
          status: HttpStatus.NOT_FOUND,
          message:
            meta?.cause ||
            'Requested record or dependent relation was not found.',
        };
      case 'P2026':
        return {
          status: HttpStatus.BAD_REQUEST,
          message:
            'Current database provider does not support a feature used in the query.',
        };
      case 'P2027':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Multiple database errors occurred during query execution.',
        };
      case 'P2028':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Transaction API error.',
        };
      case 'P2030':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Cannot find a full-text index to use for the search.',
        };
      case 'P2031':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message:
            'Prisma requires a replica set for transactions on this database provider.',
        };
      case 'P2033':
        return {
          status: HttpStatus.BAD_REQUEST,
          message:
            'Number exceeds 64-bit signed integer limits; use BigInt if large values are needed.',
        };
      case 'P2034':
        return {
          status: HttpStatus.CONFLICT,
          message:
            'Transaction failed due to a write conflict or deadlock. Please retry.',
        };
      case 'P2035':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Assertion violation on the database.',
        };
      case 'P2036':
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Error in external connector.',
        };
      case 'P2037':
        return {
          status: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'Too many database connections opened.',
        };
      case 'P2038':
        return {
          status: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'Database driver adapter is missing or misconfigured.',
        };
      case 'P2039':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Database driver error occurred during query execution.',
        };

      default:
        return {
          status: HttpStatus.BAD_REQUEST,
          message: `Database error (${code}).`,
        };
    }
  }
}
