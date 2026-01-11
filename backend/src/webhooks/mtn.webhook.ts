import { Request, Response } from 'express';
import prisma from '../config/database';

export const handleMTNWebhook = async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    
    console.log('MTN Webhook received:', JSON.stringify(payload, null, 2));

    const { externalId, status, amount, currency, reason } = payload;

    if (!externalId) {
      console.error('MTN Webhook - Missing externalId (orderId)');
      return res.status(400).json({ error: 'Invalid webhook payload' });
    }

    const order = await prisma.order.findUnique({
      where: { id: externalId },
    });

    if (!order) {
      console.error(`MTN Webhook - Order not found: ${externalId}`);
      return res.status(404).json({ error: 'Order not found' });
    }

    let paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' = 'PENDING';
    let orderStatus = order.status;

    switch (status?.toLowerCase()) {
      case 'successful':
        paymentStatus = 'PAID';
        orderStatus = 'CONFIRMED';
        break;
      case 'failed':
        paymentStatus = 'FAILED';
        break;
      case 'pending':
        paymentStatus = 'PENDING';
        break;
    }

    await prisma.order.update({
      where: { id: externalId },
      data: {
        paymentStatus,
        status: orderStatus,
        paidAt: paymentStatus === 'PAID' ? new Date() : null,
      },
    });

    console.log(`MTN Webhook - Order ${order.orderNumber} updated to ${paymentStatus}`);

    res.status(200).json({ success: true, message: 'Webhook processed' });
  } catch (error) {
    console.error('MTN Webhook - Error processing webhook:', error);
    res.status(500).json({
      error: 'Failed to process webhook',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
