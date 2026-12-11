import { and, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { assignments, submissions, gradeRecords } from '../db/schema.js';
import { calculateGrade } from '../utils/gradeUtils.js';
import { API_Error } from '../utils/api-error.js';
import { API_Response } from '../utils/api-response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateId } from '../utils/idUtils.js';

export const getAssignments = asyncHandler(async (req, res) => {
  const { courseCode } = req.query;
  const rows = courseCode
    ? await db.select().from(assignments).where(eq(assignments.courseCode, courseCode.toUpperCase()))
    : await db.select().from(assignments);

  return API_Response.ok(res, 'Assignments fetched', rows);
});

export const createAssignment = asyncHandler(async (req, res) => {
  const { courseCode, title, description, deadline, maxMarks } = req.body;
  const [assignment] = await db
    .insert(assignments)
    .values({
      assignmentId: generateId('ASG'),
      courseCode: courseCode.toUpperCase(),
      title,
      description: description || '',
      deadline: new Date(deadline),
      maxMarks,
      createdBy: req.user.userId
    })
    .returning();

  return API_Response.created(res, 'Assignment created', assignment);
});

export const submitAssignment = asyncHandler(async (req, res) => {
  const { assignmentId } = req.params;
  const [assignment] = await db
    .select()
    .from(assignments)
    .where(eq(assignments.assignmentId, assignmentId))
    .limit(1);

  if (!assignment) throw API_Error.notFound('Assignment not found');

  const status = new Date() > new Date(assignment.deadline) ? 'Late Submission' : 'Submitted';
  const fileName = req.file ? req.file.originalname : req.body.fileName || 'submission.pdf';
  const fileUrl = req.file ? `/uploads/${req.file.filename}` : req.body.fileUrl || '#';

  const [submission] = await db
    .insert(submissions)
    .values({
      submissionId: generateId('SUB'),
      assignmentId,
      courseCode: assignment.courseCode,
      studentId: req.user.userId,
      studentName: req.user.name,
      fileName,
      fileUrl,
      status
    })
    .returning();

  const message =
    status === 'Late Submission'
      ? 'Submitted (Flagged as Late Submission)'
      : 'Assignment submitted successfully';

  return API_Response.created(res, message, submission);
});

export const getSubmissions = asyncHandler(async (req, res) => {
  const conditions = [];
  if (req.query.assignmentId) conditions.push(eq(submissions.assignmentId, req.query.assignmentId));
  if (req.query.courseCode) conditions.push(eq(submissions.courseCode, req.query.courseCode.toUpperCase()));
  if (req.user.role === 'student') conditions.push(eq(submissions.studentId, req.user.userId));

  const rows =
    conditions.length > 0
      ? await db.select().from(submissions).where(and(...conditions))
      : await db.select().from(submissions);

  return API_Response.ok(res, 'Submissions fetched', rows);
});

export const gradeSubmission = asyncHandler(async (req, res) => {
  const { submissionId } = req.params;
  const { marksObtained, feedback } = req.body;

  const [target] = await db
    .select()
    .from(submissions)
    .where(eq(submissions.submissionId, submissionId))
    .limit(1);
  if (!target) throw API_Error.notFound('Submission not found');

  const [assignment] = await db
    .select()
    .from(assignments)
    .where(eq(assignments.assignmentId, target.assignmentId))
    .limit(1);
  const maxMarks = assignment ? assignment.maxMarks : 100;

  // Throws API_Error.badRequest if out of range
  const grade = calculateGrade(marksObtained, maxMarks);

  const [updatedSub] = await db
    .update(submissions)
    .set({ marksObtained, grade, feedback: feedback || '', status: 'Graded' })
    .where(eq(submissions.submissionId, submissionId))
    .returning();

  const [existingGrade] = await db
    .select()
    .from(gradeRecords)
    .where(
      and(
        eq(gradeRecords.studentId, target.studentId),
        eq(gradeRecords.courseCode, target.courseCode)
      )
    )
    .limit(1);

  if (existingGrade) {
    await db
      .update(gradeRecords)
      .set({ marksObtained, maxMarks, grade, updatedAt: new Date() })
      .where(eq(gradeRecords.recordId, existingGrade.recordId));
  } else {
    await db.insert(gradeRecords).values({
      recordId: generateId('R'),
      studentId: target.studentId,
      courseCode: target.courseCode,
      marksObtained,
      maxMarks,
      grade
    });
  }

  return API_Response.ok(res, 'Grade updated successfully', updatedSub);
});
