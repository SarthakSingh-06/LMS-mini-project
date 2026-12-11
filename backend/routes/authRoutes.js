import express from 'express';
import { login, refresh, me, logout } from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { loginSchema, refreshTokenSchema } from '../validators/schemas.js';

const router = express.Router();

router.post('/login', validate(loginSchema), login);
router.post('/refresh', validate(refreshTokenSchema), refresh);
router.get('/me', authenticate, me);
router.post('/logout', authenticate, logout);

export default router;
