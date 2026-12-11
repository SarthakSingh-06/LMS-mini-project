import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { courses, enrollments } from '../db/schema.js';
import { API_Error } from '../utils/api-error.js';
import { API_Response } from '../utils/api-response.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCourses = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const [allCourses, allEnrollments] = await Promise.all([
    db.select().from(courses),
    db.select().from(enrollments)
  ]);

  let enriched = allCourses.map((c) => ({
    ...c,
    enrolledStudents: allEnrollments
      .filter((e) => e.courseCode === c.courseCode)
      .map((e) => e.studentId)
  }));

  if (search) {
    const q = search.toLowerCase();
    enriched = enriched.filter(
      (c) =>
        c.courseCode.toLowerCase().includes(q) ||
        c.courseTitle.toLowerCase().includes(q)
    );
  }

  return API_Response.ok(res, 'Courses fetched', enriched);
});

export const getCourseByCode = asyncHandler(async (req, res) => {
  const code = req.params.courseCode.toUpperCase();
  const [course] = await db.select().from(courses).where(eq(courses.courseCode, code)).limit(1);
  if (!course) throw API_Error.notFound('Course not found');

  const enrolled = await db.select().from(enrollments).where(eq(enrollments.courseCode, code));
  return API_Response.ok(res, 'Course fetched', {
    ...course,
    enrolledStudents: enrolled.map((e) => e.studentId)
  });
});

export const createCourse = asyncHandler(async (req, res) => {
  const { courseCode, courseTitle, description, instructorId, semester } = req.body;
  const [course] = await db
    .insert(courses)
    .values({
      courseCode: courseCode.toUpperCase(),
      courseTitle,
      description: description || '',
      instructorId: instructorId || req.user.userId,
      semester
    })
    .returning();

  return API_Response.created(res, 'Course created successfully', {
    ...course,
    enrolledStudents: []
  });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const code = req.params.courseCode.toUpperCase();
  const [updated] = await db
    .update(courses)
    .set(req.body)
    .where(eq(courses.courseCode, code))
    .returning();

  if (!updated) throw API_Error.notFound('Course not found');
  return API_Response.ok(res, 'Course updated successfully', updated);
});

export const deleteCourse = asyncHandler(async (req, res) => {
  const code = req.params.courseCode.toUpperCase();
  const deleted = await db.delete(courses).where(eq(courses.courseCode, code)).returning();
  if (deleted.length === 0) throw API_Error.notFound('Course not found');

  return API_Response.ok(res, 'Course deleted successfully');
});

export const enrollInCourse = asyncHandler(async (req, res) => {
  const code = req.params.courseCode.toUpperCase();
  const studentId = req.user.role === 'student' ? req.user.userId : req.body.studentId;
  if (!studentId) throw API_Error.badRequest('Student ID is required');

  const [course] = await db.select().from(courses).where(eq(courses.courseCode, code)).limit(1);
  if (!course) throw API_Error.notFound('Course not found');

  try {
    await db.insert(enrollments).values({ courseCode: code, studentId });
  } catch (err) {
    if (err.code === '23505') {
      throw API_Error.conflict('Already enrolled in this course');
    }
    throw err;
  }

  return API_Response.ok(res, `Enrolled in ${code} successfully`);
});
