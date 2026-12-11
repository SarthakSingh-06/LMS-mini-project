import express from 'express';
import {
  getCourses,
  getCourseByCode,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse
} from '../controllers/courseController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createCourseSchema, updateCourseSchema } from '../validators/schemas.js';

const router = express.Router();

router.get('/', authenticate, getCourses);
router.get('/:courseCode', authenticate, getCourseByCode);
router.post('/', authenticate, authorize('admin', 'instructor'), validate(createCourseSchema), createCourse);
router.put('/:courseCode', authenticate, authorize('admin', 'instructor'), validate(updateCourseSchema), updateCourse);
router.delete('/:courseCode', authenticate, authorize('admin', 'instructor'), deleteCourse);
router.post('/:courseCode/enroll', authenticate, authorize('student', 'admin'), enrollInCourse);

export default router;
