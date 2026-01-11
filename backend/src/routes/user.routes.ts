import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
const userController = new UserController();

router.get('/', authenticate, authorize('ADMIN'), (req, res) =>
  userController.getAll(req, res)
);

router.get('/:id', authenticate, (req, res) => userController.getById(req, res));

router.put('/:id', authenticate, (req, res) => userController.update(req, res));

router.delete('/:id', authenticate, authorize('ADMIN'), (req, res) =>
  userController.delete(req, res)
);

router.get('/:id/products', authenticate, (req, res) =>
  userController.getUserProducts(req, res)
);

router.get('/:id/orders', authenticate, (req, res) =>
  userController.getUserOrders(req, res)
);

export default router;
