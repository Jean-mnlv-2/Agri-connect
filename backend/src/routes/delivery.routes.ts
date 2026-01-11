import { Router } from 'express';
import { DeliveryController } from '../controllers/delivery.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
const deliveryController = new DeliveryController();

router.get('/', authenticate, (req, res) => deliveryController.getAll(req, res));

router.get('/:id', authenticate, (req, res) => deliveryController.getById(req, res));

router.put('/:id/assign', authenticate, authorize('ADMIN'), (req, res) =>
  deliveryController.assignPartner(req, res)
);

router.put(
  '/:id/status',
  authenticate,
  authorize('DELIVERY_PARTNER', 'ADMIN'),
  (req, res) => deliveryController.updateStatus(req, res)
);

router.put('/:id/tracking', authenticate, authorize('ADMIN'), (req, res) =>
  deliveryController.updateTracking(req, res)
);

export default router;
