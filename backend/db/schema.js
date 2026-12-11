import {
  pgTable,
  varchar,
  text,
  integer,
  timestamp,
  jsonb,
  primaryKey,
  pgEnum
} from 'drizzle-orm/pg-core';

export const userRoleEnum = pgEnum('user_role', ['admin', 'instructor', 'student']);

export const users = pgTable('users', {
  userId: varchar('user_id', { length: 32 }).primaryKey(),
  username: varchar('username', { length: 64 }).notNull().unique(),
  password: text('password').notNull(),
  role: userRoleEnum('role').notNull(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 150 }).notNull().unique(),
  phone: varchar('phone', { length: 30 }).default(''),
  department: varchar('department', { length: 80 }).default(''),
  rollNo: varchar('roll_no', { length: 40 }).default(''),
  semester: integer('semester'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const courses = pgTable('courses', {
  courseCode: varchar('course_code', { length: 24 }).primaryKey(),
  courseTitle: varchar('course_title', { length: 150 }).notNull(),
  description: text('description').default(''),
  instructorId: varchar('instructor_id', { length: 32 }).references(() => users.userId, {
    onDelete: 'set null'
  }),
  semester: integer('semester').default(1).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const enrollments = pgTable(
  'enrollments',
  {
    courseCode: varchar('course_code', { length: 24 })
      .notNull()
      .references(() => courses.courseCode, { onDelete: 'cascade' }),
    studentId: varchar('student_id', { length: 32 })
      .notNull()
      .references(() => users.userId, { onDelete: 'cascade' }),
    enrolledAt: timestamp('enrolled_at').defaultNow().notNull()
  },
  (table) => ({
    pk: primaryKey({ columns: [table.courseCode, table.studentId] })
  })
);

export const materials = pgTable('materials', {
  materialId: varchar('material_id', { length: 32 }).primaryKey(),
  courseCode: varchar('course_code', { length: 24 })
    .notNull()
    .references(() => courses.courseCode, { onDelete: 'cascade' }),
  title: varchar('title', { length: 200 }).notNull(),
  type: varchar('type', { length: 32 }).default('PDF').notNull(),
  fileUrl: text('file_url').notNull(),
  uploadedBy: varchar('uploaded_by', { length: 32 }).references(() => users.userId, {
    onDelete: 'set null'
  }),
  uploadDate: timestamp('upload_date').defaultNow().notNull()
});

export const assignments = pgTable('assignments', {
  assignmentId: varchar('assignment_id', { length: 32 }).primaryKey(),
  courseCode: varchar('course_code', { length: 24 })
    .notNull()
    .references(() => courses.courseCode, { onDelete: 'cascade' }),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description').default(''),
  deadline: timestamp('deadline').notNull(),
  maxMarks: integer('max_marks').default(100).notNull(),
  createdBy: varchar('created_by', { length: 32 }).references(() => users.userId, {
    onDelete: 'set null'
  }),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const submissions = pgTable('submissions', {
  submissionId: varchar('submission_id', { length: 32 }).primaryKey(),
  assignmentId: varchar('assignment_id', { length: 32 })
    .notNull()
    .references(() => assignments.assignmentId, { onDelete: 'cascade' }),
  courseCode: varchar('course_code', { length: 24 })
    .notNull()
    .references(() => courses.courseCode, { onDelete: 'cascade' }),
  studentId: varchar('student_id', { length: 32 })
    .notNull()
    .references(() => users.userId, { onDelete: 'cascade' }),
  studentName: varchar('student_name', { length: 120 }).notNull(),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  fileUrl: text('file_url').notNull(),
  status: varchar('status', { length: 40 }).default('Submitted').notNull(),
  marksObtained: integer('marks_obtained'),
  grade: varchar('grade', { length: 8 }),
  feedback: text('feedback').default(''),
  submittedAt: timestamp('submitted_at').defaultNow().notNull()
});

export const quizzes = pgTable('quizzes', {
  quizId: varchar('quiz_id', { length: 32 }).primaryKey(),
  courseCode: varchar('course_code', { length: 24 })
    .notNull()
    .references(() => courses.courseCode, { onDelete: 'cascade' }),
  title: varchar('title', { length: 200 }).notNull(),
  maxMarks: integer('max_marks').notNull(),
  questions: jsonb('questions').notNull(),
  createdBy: varchar('created_by', { length: 32 }).references(() => users.userId, {
    onDelete: 'set null'
  }),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const quizAttempts = pgTable('quiz_attempts', {
  attemptId: varchar('attempt_id', { length: 32 }).primaryKey(),
  quizId: varchar('quiz_id', { length: 32 })
    .notNull()
    .references(() => quizzes.quizId, { onDelete: 'cascade' }),
  quizTitle: varchar('quiz_title', { length: 200 }).notNull(),
  courseCode: varchar('course_code', { length: 24 })
    .notNull()
    .references(() => courses.courseCode, { onDelete: 'cascade' }),
  studentId: varchar('student_id', { length: 32 })
    .notNull()
    .references(() => users.userId, { onDelete: 'cascade' }),
  studentName: varchar('student_name', { length: 120 }).notNull(),
  score: integer('score').notNull(),
  maxMarks: integer('max_marks').notNull(),
  wrongQuestions: jsonb('wrong_questions').notNull().default([]),
  attemptedAt: timestamp('attempted_at').defaultNow().notNull()
});

export const gradeRecords = pgTable('grade_records', {
  recordId: varchar('record_id', { length: 32 }).primaryKey(),
  studentId: varchar('student_id', { length: 32 })
    .notNull()
    .references(() => users.userId, { onDelete: 'cascade' }),
  courseCode: varchar('course_code', { length: 24 })
    .notNull()
    .references(() => courses.courseCode, { onDelete: 'cascade' }),
  marksObtained: integer('marks_obtained').notNull(),
  maxMarks: integer('max_marks').default(100).notNull(),
  grade: varchar('grade', { length: 8 }).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});
