import express from 'express';
import { getGrades, getReports } from '../controllers/gradeController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, getGrades);
router.get('/reports', authenticate, getReports);

export default router;
