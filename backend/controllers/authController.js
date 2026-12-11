import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { generateTokens, verifyRefreshToken } from '../utils/tokenUtils.js';
import { API_Error } from '../utils/api-error.js';
import { API_Response } from '../utils/api-response.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    throw API_Error.unauthorized('Invalid credentials');
  }

  const { accessToken, refreshToken } = generateTokens(user);
  const { password: _, ...safeUser } = user;

  return API_Response.ok(res, 'Login successful', { accessToken, refreshToken, user: safeUser });
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw API_Error.unauthorized('Invalid or expired refresh token');
  }

  const [user] = await db.select().from(users).where(eq(users.userId, decoded.userId)).limit(1);
  if (!user) {
    throw API_Error.unauthorized('User no longer exists');
  }

  const tokens = generateTokens(user);
  return API_Response.ok(res, 'Tokens refreshed', tokens);
});

export const me = asyncHandler(async (req, res) => {
  const [user] = await db.select().from(users).where(eq(users.userId, req.user.userId)).limit(1);
  if (!user) throw API_Error.notFound('User not found');

  const { password: _, ...safeUser } = user;
  return API_Response.ok(res, 'Profile fetched', { user: safeUser });
});

export const logout = (_req, res) => {
  return API_Response.ok(res, 'Logged out successfully');
};
