import { API_Error } from '../utils/api-error.js';
import { env } from '../env.js';

export function notFoundHandler(_req, _res, next) {
  next(API_Error.notFound('Route not found'));
}

export function errorHandler(err, _req, res, _next) {
  let apiError = err;

  // Map PostgreSQL unique constraint violation to 409 Conflict
  if (err?.code === '23505') {
    apiError = API_Error.conflict('Resource already exists (duplicate entry)');
  } else if (!(err instanceof API_Error)) {
    apiError = API_Error.internalServerError(err?.message || 'Internal Server Error');
  }

  return res.status(apiError.statusCode).json({
    success: false,
    message: apiError.message,
    errors: apiError.errors,
    data: null,
    ...(env.NODE_ENV === 'development' ? { stack: apiError.stack } : {})
  });
}
