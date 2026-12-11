import express from 'express';
import { getMaterials, uploadMaterial, deleteMaterial } from '../controllers/materialController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { createMaterialSchema } from '../validators/schemas.js';

const router = express.Router();

router.get('/', authenticate, getMaterials);
router.post(
  '/',
  authenticate,
  authorize('instructor', 'admin'),
  upload.single('file'),
  validate(createMaterialSchema),
  uploadMaterial
);
router.delete('/:materialId', authenticate, authorize('instructor', 'admin'), deleteMaterial);

export default router;
