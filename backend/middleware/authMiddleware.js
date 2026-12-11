import { verifyAccessToken } from '../utils/tokenUtils.js';
import { API_Error } from '../utils/api-error.js';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(API_Error.unauthorized('Unauthorized: No access token provided'));
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    return next(API_Error.unauthorized('Unauthorized: Access token invalid or expired'));
  }
}

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(API_Error.forbidden('Forbidden: Insufficient role permissions'));
    }
    next();
  };
}
