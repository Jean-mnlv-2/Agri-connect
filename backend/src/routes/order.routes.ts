import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
const orderController = new OrderController();

router.get('/', authenticate, (req, res) => orderController.getAll(req, res));

router.get('/:id', authenticate, (req, res) => orderController.getById(req, res));

router.post('/', authenticate, authorize('BUYER', 'ADMIN'), (req, res) =>
  orderController.create(req, res)
);

router.put('/:id/status', authenticate, (req, res) =>
  orderController.updateStatus(req, res)
);

router.put('/:id/cancel', authenticate, (req, res) =>
  orderController.cancel(req, res)
);

export default router;
