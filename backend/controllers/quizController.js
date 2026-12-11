import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { courses, quizzes, quizAttempts } from '../db/schema.js';
import { API_Error } from '../utils/api-error.js';
import { API_Response } from '../utils/api-response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateId } from '../utils/idUtils.js';
import { getWrongQuestions } from '../utils/quizUtils.js';

export const getQuizzes = asyncHandler(async (req, res) => {
  const { courseCode } = req.query;
  const rows = courseCode
    ? await db.select().from(quizzes).where(eq(quizzes.courseCode, courseCode.toUpperCase()))
    : await db.select().from(quizzes);

  return API_Response.ok(res, 'Quizzes fetched', rows);
});

export const createQuiz = asyncHandler(async (req, res) => {
  const { courseCode, title, questions } = req.body;
  const [quiz] = await db
    .insert(quizzes)
    .values({
      quizId: generateId('QZ'),
      courseCode: courseCode.toUpperCase(),
      title,
      maxMarks: questions.length * 10,
      questions,
      createdBy: req.user.userId
    })
    .returning();

  return API_Response.created(res, 'Quiz created successfully', quiz);
});

export const attemptQuiz = asyncHandler(async (req, res) => {
  const [quiz] = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.quizId, req.params.quizId))
    .limit(1);
  if (!quiz) throw API_Error.notFound('Quiz not found');

  const { answers } = req.body;
  const correctCount = quiz.questions.reduce(
    (acc, q, idx) => (Number(answers[idx]) === Number(q.correctIndex) ? acc + 1 : acc),
    0
  );

  const score = correctCount * 10;
  const [attempt] = await db
    .insert(quizAttempts)
    .values({
      attemptId: generateId('QA'),
      quizId: quiz.quizId,
      quizTitle: quiz.title,
      courseCode: quiz.courseCode,
      studentId: req.user.userId,
      studentName: req.user.name,
      score,
      maxMarks: quiz.maxMarks,
      wrongQuestions: getWrongQuestions(quiz.questions, answers)
    })
    .returning();

  return API_Response.created(res, 'Quiz submitted', attempt);
});

export const getAttempts = asyncHandler(async (req, res) => {
  let rows = await db.select().from(quizAttempts);
  if (req.user.role === 'student') {
    rows = rows.filter((attempt) => attempt.studentId === req.user.userId);
  } else if (req.user.role === 'instructor') {
    const instructorCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.instructorId, req.user.userId));
    const courseCodes = new Set(instructorCourses.map((course) => course.courseCode));
    rows = rows.filter((attempt) => courseCodes.has(attempt.courseCode));
  }

  return API_Response.ok(res, 'Quiz attempts fetched', rows);
});
