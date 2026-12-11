import express from 'express';
import { getQuizzes, createQuiz, attemptQuiz, getAttempts } from '../controllers/quizController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createQuizSchema, attemptQuizSchema } from '../validators/schemas.js';

const router = express.Router();

router.get('/', authenticate, getQuizzes);
router.post('/', authenticate, authorize('instructor', 'admin'), validate(createQuizSchema), createQuiz);
router.post('/:quizId/attempt', authenticate, authorize('student'), validate(attemptQuizSchema), attemptQuiz);
router.get('/attempts', authenticate, getAttempts);

export default router;
