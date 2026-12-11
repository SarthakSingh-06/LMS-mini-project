import express from 'express';
import {
  getAssignments,
  createAssignment,
  submitAssignment,
  getSubmissions,
  gradeSubmission
} from '../controllers/assignmentController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { createAssignmentSchema, gradeSubmissionSchema } from '../validators/schemas.js';

const router = express.Router();

router.get('/', authenticate, getAssignments);
router.post('/', authenticate, authorize('instructor', 'admin'), validate(createAssignmentSchema), createAssignment);
router.post('/:assignmentId/submit', authenticate, authorize('student'), upload.single('file'), submitAssignment);
router.get('/submissions', authenticate, getSubmissions);
router.put(
  '/submissions/:submissionId/grade',
  authenticate,
  authorize('instructor', 'admin'),
  validate(gradeSubmissionSchema),
  gradeSubmission
);

export default router;
