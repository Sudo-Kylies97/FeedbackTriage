import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

export interface RequestWithId extends Request {
  correlationId: string;
  startTime: number;
}

/**
 * Request logging middleware that adds correlation ID and logs request metadata
 * Logs: method, path, status, latency, correlation ID
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  // Cast to our extended interface
  const typedReq = req as RequestWithId;

  // Generate or use existing correlation ID
  typedReq.correlationId = req.headers['x-correlation-id'] as string || uuidv4();
  typedReq.startTime = Date.now();

  // Log request
  console.log(`[${typedReq.correlationId}] ${req.method} ${req.path}`);

  // Override res.json and res.send to capture status
  const originalJson = res.json.bind(res);
  const originalSend = res.send.bind(res);

  res.json = function (data: any) {
    const latency = Date.now() - typedReq.startTime;
    console.log(
      `[${typedReq.correlationId}] ${req.method} ${req.path} - Status: ${res.statusCode} - Latency: ${latency}ms`
    );
    return originalJson(data);
  };

  res.send = function (data: any) {
    const latency = Date.now() - typedReq.startTime;
    console.log(
      `[${typedReq.correlationId}] ${req.method} ${req.path} - Status: ${res.statusCode} - Latency: ${latency}ms`
    );
    return originalSend(data);
  };

  // Add correlation ID to response headers
  res.setHeader('x-correlation-id', typedReq.correlationId);

  next();
};
