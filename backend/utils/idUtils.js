import crypto from 'crypto';

export function generateId(prefix) {
  return `${prefix}${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}
