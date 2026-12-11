import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { API_Error } from '../utils/api-error.js';
import { API_Response } from '../utils/api-response.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  let rows = (await db.select().from(users)).map(({ password, ...u }) => u);

  if (role) rows = rows.filter((u) => u.role === role);
  if (search) {
    const q = search.toLowerCase();
    rows = rows.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.userId.toLowerCase().includes(q) ||
        (u.rollNo && u.rollNo.toLowerCase().includes(q)) ||
        u.email.toLowerCase().includes(q)
    );
  }

  return API_Response.ok(res, 'Users fetched', rows);
});

export const registerUser = asyncHandler(async (req, res) => {
  const data = req.body;
  const passwordHash = bcrypt.hashSync(data.password, 10);

  const [created] = await db
    .insert(users)
    .values({
      userId: data.userId,
      username: data.username,
      password: passwordHash,
      role: data.role,
      name: data.name,
      email: data.email,
      phone: data.phone || '',
      department: data.department || '',
      rollNo: data.role === 'student' ? data.rollNo || '' : '',
      semester: data.role === 'student' ? data.semester || 1 : null
    })
    .returning();

  const { password: _, ...safeUser } = created;
  return API_Response.created(res, 'User registered successfully', safeUser);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (userId === req.user.userId) {
    throw API_Error.badRequest('Cannot delete your own account');
  }
  const deleted = await db.delete(users).where(eq(users.userId, userId)).returning();
  if (deleted.length === 0) throw API_Error.notFound('User not found');

  return API_Response.ok(res, 'User deleted successfully');
});
