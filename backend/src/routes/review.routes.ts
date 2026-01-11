import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
const reviewController = new ReviewController();

router.get('/products/:id/reviews', (req, res) =>
  reviewController.getByProduct(req, res)
);

router.post('/products/:id/reviews', authenticate, authorize('BUYER', 'ADMIN'), (req, res) =>
  reviewController.create(req, res)
);

router.delete('/:id', authenticate, (req, res) => reviewController.delete(req, res));

export default router;
