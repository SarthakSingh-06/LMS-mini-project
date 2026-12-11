import express from 'express';
import { getUsers, registerUser, deleteUser } from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { registerUserSchema } from '../validators/schemas.js';

const router = express.Router();

router.get('/', authenticate, authorize('admin', 'instructor'), getUsers);
router.post('/', authenticate, authorize('admin'), validate(registerUserSchema), registerUser);
router.delete('/:userId', authenticate, authorize('admin'), deleteUser);

export default router;
