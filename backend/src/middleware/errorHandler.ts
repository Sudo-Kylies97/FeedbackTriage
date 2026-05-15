import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../../../shared/types';

export interface ApiError extends Error {
  statusCode?: number;
}

export class ErrorHandler {
  public static handle = (
    err: ApiError,
    req: Request,
    res: Response<ApiResponse<null>>,
    next: NextFunction
  ) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    console.error(`[${statusCode}] ${message}`, err);

    res.status(statusCode).json({
      success: false,
      error: message,
      timestamp: new Date().toISOString(),
    });
  };
}

export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
