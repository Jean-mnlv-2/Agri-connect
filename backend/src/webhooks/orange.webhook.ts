import { Request, Response } from 'express';
import prisma from '../config/database';

export const handleOrangeWebhook = async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    
    console.log('Orange Webhook received:', JSON.stringify(payload, null, 2));

    const { order_id, status, amount, currency, message } = payload;

    if (!order_id) {
      console.error('Orange Webhook - Missing order_id');
      return res.status(400).json({ error: 'Invalid webhook payload' });
    }

    const order = await prisma.order.findUnique({
      where: { id: order_id },
    });

    if (!order) {
      console.error(`Orange Webhook - Order not found: ${order_id}`);
      return res.status(404).json({ error: 'Order not found' });
    }

    let paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' = 'PENDING';
    let orderStatus = order.status;

    switch (status?.toLowerCase()) {
      case 'success':
      case 'successful':
      case 'completed':
        paymentStatus = 'PAID';
        orderStatus = 'CONFIRMED';
        break;
      case 'failed':
      case 'error':
        paymentStatus = 'FAILED';
        break;
      case 'pending':
      case 'initiated':
        paymentStatus = 'PENDING';
        break;
    }

    await prisma.order.update({
      where: { id: order_id },
      data: {
        paymentStatus,
        status: orderStatus,
        paidAt: paymentStatus === 'PAID' ? new Date() : null,
      },
    });

    console.log(`Orange Webhook - Order ${order.orderNumber} updated to ${paymentStatus}`);

    res.status(200).json({ success: true, message: 'Webhook processed' });
  } catch (error) {
    console.error('Orange Webhook - Error processing webhook:', error);
    res.status(500).json({
      error: 'Failed to process webhook',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
