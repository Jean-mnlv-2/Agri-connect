import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { aiRateLimiter } from '../middleware/rate-limit.middleware';
import * as aiController from '../controllers/ai.controller';
import { upload } from '../middleware/upload.middleware';

const router = Router();

router.post(
  '/diagnostics',
  authenticate,
  aiRateLimiter,
  upload.single('image'),
  aiController.createDiagnostic
);
router.get('/diagnostics', authenticate, aiController.getUserDiagnostics);
router.get('/diagnostics/:id', authenticate, aiController.getDiagnostic);

router.post('/predictions', authenticate, aiRateLimiter, aiController.createPrediction);
router.get('/predictions', authenticate, aiController.getUserPredictions);
router.get('/predictions/:id', authenticate, aiController.getPrediction);

export default router;
