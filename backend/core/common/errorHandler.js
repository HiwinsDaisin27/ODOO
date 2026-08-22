import { sendError } from './response.js';

export function errorHandler(err, req, res, next) {
  console.error('💥 Unhandled Error:', err);

  if (err.name === 'ValidationError') {
    return sendError(res, 'VALIDATION_ERROR', err.message, 400, err.details);
  }

  if (err.name === 'UnauthorizedError') {
    return sendError(res, 'UNAUTHORIZED', err.message, 401);
  }

  return sendError(res, 'INTERNAL_SERVER_ERROR', err.message || 'Internal server error', err.status || 500);
}
