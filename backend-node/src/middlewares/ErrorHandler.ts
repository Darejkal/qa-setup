import { Request, Response, NextFunction } from 'express';
import { Logger } from '../utils/logger';
const { PrismaClientKnownRequestError } = require('@prisma/client');
import { ERROR_CODES, ERROR_STATUS } from '../constants/ErrorCodeConstant'

export class CustomError extends Error {
  status?: number;
  statusCode?: string;
  message: string;

  constructor(status, statusCode, message) {
    super(message);
    this.status = status;
    this.statusCode = statusCode;
    this.message = message;
  }
}

const errorHandler = (err, req: Request, res: Response, next: NextFunction) => {
  const logInfo = {
    path: req.path,
    method: req.method,
    user: req?.authorizedUser,
    err: err
  };
  //console.log(client.method);
  Logger.error(logInfo);

  console.error(`**From error middleware: ${err}`);
  let status = err.status || ERROR_STATUS.INTERNAL_SERVER_ERROR;
  if (err instanceof PrismaClientKnownRequestError) {
    let prismaError = null
    console.error(`Prisma error code: ${err.code}`)
    switch (err.code) {
      case 'P2002':
        status = ERROR_STATUS.BAD_REQUEST
        prismaError = {
          errorCode: ERROR_CODES.UNIQUE_CONSTRAINT_VIOLATION,
          message: 'A record with the same value already exists. Please check unique fields.',
        };
        break
      case 'P2003':
        status = ERROR_STATUS.BAD_REQUEST
        prismaError = {
          errorCode: ERROR_CODES.RELATION_CONSTRAINT_VIOLATION,
          message: 'The operation could not be completed due to related record constraints. Please check your input.',
        };
        break
      case 'P2016':
        status = ERROR_STATUS.BAD_REQUEST
        prismaError = {
          errorCode: ERROR_CODES.INVALID_QUERY_VALUE,
          message: 'The provided value for the query is invalid. Please check your input.',
        };
        break
      case 'P2025':
        status = ERROR_STATUS.NOT_FOUND
        prismaError = {
          errorCode: ERROR_CODES.RECORD_NOT_FOUND,
          message: 'The record you are trying to access does not exist. Please check your input.',
        };
        break
      default:
        prismaError = {
          errorCode: ERROR_CODES.UNKNOWN_ERROR,
          message: err.message || 'An unexpected error occurred.',
        };
    }

    return res.status(status).json(prismaError);
  }

  return res.status(status).json({
    errorCode: err.statusCode || ERROR_CODES.UNKNOWN_ERROR,
    message: err.message || 'An unexpected error occurred.',
  });
};

export default errorHandler;