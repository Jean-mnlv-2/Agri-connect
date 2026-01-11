import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { ReviewService } from '../services/review.service';
import { createReviewSchema } from '../validators/review.validator';
import { idParamSchema } from '../validators/common.validator';

const reviewService = new ReviewService();

export class ReviewController {
  async getByProduct(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const reviews = await reviewService.findByProduct(id);
      res.json({ data: reviews });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const { rating, comment } = createReviewSchema.parse(req.body);

      const review = await reviewService.create(req.user!.id, id, rating, comment);
      res.status(201).json(review);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      await reviewService.delete(id);
      res.json({ message: 'Review deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
