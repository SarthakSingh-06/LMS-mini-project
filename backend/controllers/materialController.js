import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { materials } from '../db/schema.js';
import { API_Error } from '../utils/api-error.js';
import { API_Response } from '../utils/api-response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateId } from '../utils/idUtils.js';

export const getMaterials = asyncHandler(async (req, res) => {
  const { courseCode } = req.query;
  const rows = courseCode
    ? await db.select().from(materials).where(eq(materials.courseCode, courseCode.toUpperCase()))
    : await db.select().from(materials);

  return API_Response.ok(res, 'Materials fetched', rows);
});

export const uploadMaterial = asyncHandler(async (req, res) => {
  const { courseCode, title, type, fileUrl } = req.body;
  const resolvedUrl = req.file ? `/uploads/${req.file.filename}` : fileUrl || '#';

  const [material] = await db
    .insert(materials)
    .values({
      materialId: generateId('M'),
      courseCode: courseCode.toUpperCase(),
      title,
      type: type || (req.file ? 'PDF' : 'Link'),
      fileUrl: resolvedUrl,
      uploadedBy: req.user.userId
    })
    .returning();

  return API_Response.created(res, 'Study material uploaded', material);
});

export const deleteMaterial = asyncHandler(async (req, res) => {
  const deleted = await db
    .delete(materials)
    .where(eq(materials.materialId, req.params.materialId))
    .returning();
  if (deleted.length === 0) throw API_Error.notFound('Material not found');

  return API_Response.ok(res, 'Material deleted');
});
