import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';
import { isProduction } from '../config/env';

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found`, 'ROUTE_NOT_FOUND'));
};

export const errorHandler = (error: Error, _req: Request, res: Response, _next: NextFunction) => {
  void _next;

  if (error instanceof ZodError) {
    return res.status(422).json({
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      issues: error.flatten()
    });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      message: error.message,
      code: error.code,
      details: error.details
    });
  }

  console.error(error);
  return res.status(500).json({
    message: 'Internal server error',
    code: 'INTERNAL_SERVER_ERROR',
    stack: isProduction ? undefined : error.stack
  });
};
