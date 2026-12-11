import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required')
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
});

export const registerUserSchema = z.object({
  userId: z.string().trim().min(2, 'User ID is required'),
  username: z.string().trim().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'instructor', 'student']),
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().optional().default(''),
  department: z.string().optional().default(''),
  rollNo: z.string().optional().default(''),
  semester: z.coerce.number().int().min(1).max(12).optional()
});

export const createCourseSchema = z.object({
  courseCode: z.string().trim().min(2, 'Course Code is required'),
  courseTitle: z.string().trim().min(2, 'Course Title is required'),
  description: z.string().optional().default(''),
  instructorId: z.string().optional(),
  semester: z.coerce.number().int().min(1).max(12).default(1)
});

export const updateCourseSchema = createCourseSchema.partial();

export const createMaterialSchema = z.object({
  courseCode: z.string().trim().min(2, 'Course code is required'),
  title: z.string().trim().min(2, 'Material title is required'),
  type: z.enum(['PDF', 'Notes', 'Video', 'Link']).optional().default('PDF'),
  fileUrl: z.string().optional()
});

export const createAssignmentSchema = z.object({
  courseCode: z.string().trim().min(2, 'Course code is required'),
  title: z.string().trim().min(2, 'Assignment title is required'),
  description: z.string().optional().default(''),
  deadline: z.string().refine((val) => !isNaN(Date.parse(val)), 'Valid deadline date is required'),
  maxMarks: z.coerce.number().int().min(1).max(1000).default(100)
});

export const gradeSubmissionSchema = z.object({
  marksObtained: z.coerce.number().min(0, 'Marks cannot be negative'),
  feedback: z.string().optional().default('')
});

export const createQuizSchema = z.object({
  courseCode: z.string().trim().min(2, 'Course code is required'),
  title: z.string().trim().min(2, 'Quiz title is required'),
  questions: z
    .array(
      z.object({
        question: z.string().min(1),
        options: z.array(z.string().min(1)).min(2),
        correctIndex: z.number().int().min(0)
      })
    )
    .min(1, 'At least one question is required')
});

export const attemptQuizSchema = z.object({
  answers: z.array(z.coerce.number().int())
});
