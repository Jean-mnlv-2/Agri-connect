import { Router, Response } from 'express';
import { AuthRequest } from '../types/express';
import { authenticate } from '../middleware/auth.middleware';
import {
  requireRole,
  requireFarmer,
  requireBuyer,
  requireAdmin,
  requireFarmerOrSupplier,
} from '../middleware/role.middleware';

const router = Router();

router.get('/public', (req: AuthRequest, res: Response) => {
  res.json({
    status: 'success',
    message: 'This is a public route',
  });
});

router.get('/authenticated', authenticate, (req: AuthRequest, res: Response) => {
  res.json({
    status: 'success',
    message: 'You are authenticated',
    user: req.user,
  });
});

router.get('/farmer-only', authenticate, requireFarmer, (req: AuthRequest, res: Response) => {
  res.json({
    status: 'success',
    message: 'This route is only accessible by farmers',
    user: req.user,
  });
});

router.get('/buyer-only', authenticate, requireBuyer, (req: AuthRequest, res: Response) => {
  res.json({
    status: 'success',
    message: 'This route is only accessible by buyers',
    user: req.user,
  });
});

router.get('/admin-only', authenticate, requireAdmin, (req: AuthRequest, res: Response) => {
  res.json({
    status: 'success',
    message: 'This route is only accessible by admins',
    user: req.user,
  });
});

router.post(
  '/products',
  authenticate,
  requireFarmerOrSupplier,
  (req: AuthRequest, res: Response) => {
    res.json({
      status: 'success',
      message: 'Product creation endpoint (farmers and suppliers only)',
      user: req.user,
      body: req.body,
    });
  }
);

router.get(
  '/multi-role',
  authenticate,
  requireRole('FARMER', 'BUYER', 'SUPPLIER'),
  (req: AuthRequest, res: Response) => {
    res.json({
      status: 'success',
      message: 'This route is accessible by farmers, buyers, and suppliers',
      user: req.user,
    });
  }
);

export default router;
