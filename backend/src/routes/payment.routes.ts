import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as paymentController from '../controllers/payment.controller';
import { handleMTNWebhook } from '../webhooks/mtn.webhook';
import { handleOrangeWebhook } from '../webhooks/orange.webhook';

const router = Router();

router.post('/orders/:orderId/pay', authenticate, paymentController.initiatePayment);

router.get('/orders/:orderId/payment-status', authenticate, paymentController.checkPaymentStatus);

router.post('/orders/:orderId/refund', authenticate, paymentController.refundPayment);

router.post('/webhooks/mtn', handleMTNWebhook);
router.post('/webhooks/orange', handleOrangeWebhook);

export default router;
