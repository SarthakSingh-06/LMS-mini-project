import { API_Error } from '../utils/api-error.js';

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message
      }));
      return next(API_Error.badRequest(errors[0]?.message || 'Validation failed', errors));
    }
    req.body = result.data;
    next();
  };
}
