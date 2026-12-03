import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';
import { ENV } from '../config/env';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void {
  // If headers have already been sent, delegate to default Express handler
  if (res.headersSent) {
    return next(err);
  }

  // Handle known AppError instances
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        details: err.details || null,
      },
    });
    return;
  }

  // Handle Zod Validation Errors
  if (err instanceof ZodError) {
    const formattedIssues = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    res.status(422).json({
      success: false,
      error: {
        message: 'Validation failed',
        details: formattedIssues,
      },
    });
    return;
  }

  // Handle MongoDB Duplicate Key (E11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    res.status(409).json({
      success: false,
      error: {
        message: `A record with this ${field} already exists.`,
      },
    });
    return;
  }

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    res.status(400).json({
      success: false,
      error: {
        message: `Invalid identifier format: ${err.path}`,
      },
    });
    return;
  }

  // Catch-all unhandled errors (500)
  console.error('[Unhandled Server Error]:', err);

  res.status(500).json({
    success: false,
    error: {
      message: ENV.NODE_ENV === 'production' ? 'Internal server error occurred' : err.message || 'Internal server error',
      ...(ENV.NODE_ENV !== 'production' && { stack: err.stack }),
    },
  });
}
