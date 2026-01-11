import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();
const productController = new ProductController();

router.get('/', (req, res) => productController.getAll(req, res));

router.get('/categories', (req, res) => productController.getCategories(req, res));

router.get('/nearby', (req, res) => productController.getNearby(req, res));

router.get('/:id', (req, res) => productController.getById(req, res));

router.post(
  '/',
  authenticate,
  authorize('FARMER', 'SUPPLIER', 'ADMIN'),
  upload.array('images', 5),
  (req, res) => productController.create(req, res)
);

router.put(
  '/:id',
  authenticate,
  authorize('FARMER', 'SUPPLIER', 'ADMIN'),
  upload.array('images', 5),
  (req, res) => productController.update(req, res)
);

router.delete(
  '/:id',
  authenticate,
  authorize('FARMER', 'SUPPLIER', 'ADMIN'),
  (req, res) => productController.delete(req, res)
);

export default router;
