import { Request, Response } from 'express';
import { getPaymentProvider } from '../services/payment';
import prisma from '../config/database';

export const initiatePayment = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const { phoneNumber } = req.body;
    const userId = (req as any).user?.id;

    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { buyer: true, items: true },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.buyerId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (order.paymentStatus !== 'PENDING') {
      return res.status(400).json({ 
        error: 'Order payment already processed or cancelled',
        currentStatus: order.paymentStatus,
      });
    }

    const provider = getPaymentProvider(order.paymentMethod);

    const callbackUrl = `${process.env.API_URL || 'http://localhost:4000'}/api/payments/webhooks/${
      order.paymentMethod === 'MOBILE_MONEY_MTN' ? 'mtn' : 'orange'
    }`;

    const result = await provider.initiate({
      amount: order.totalAmount,
      currency: order.currency,
      phoneNumber,
      orderId: order.id,
      description: `AgriConnect Order ${order.orderNumber}`,
      callbackUrl,
    });

    if (result.success) {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          transactionId: result.transactionId,
          transactionRef: result.referenceId,
          paymentPhone: phoneNumber,
        },
      });
    }

    res.json(result);
  } catch (error) {
    console.error('Error initiating payment:', error);
    res.status(500).json({
      error: 'Failed to initiate payment',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

export const checkPaymentStatus = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const userId = (req as any).user?.id;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.buyerId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (!order.transactionId) {
      return res.status(400).json({ error: 'No payment transaction found for this order' });
    }

    const provider = getPaymentProvider(order.paymentMethod);
    const status = await provider.checkStatus(order.transactionId);

    if (status.status === 'SUCCESSFUL' && order.paymentStatus !== 'PAID') {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: 'PAID',
          paidAt: new Date(),
          status: 'CONFIRMED',
        },
      });
    } else if (status.status === 'FAILED' && order.paymentStatus !== 'FAILED') {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: 'FAILED',
        },
      });
    }

    res.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentStatus: status.status,
      transactionId: order.transactionId,
      amount: order.totalAmount,
      currency: order.currency,
      reason: status.reason,
    });
  } catch (error) {
    console.error('Error checking payment status:', error);
    res.status(500).json({
      error: 'Failed to check payment status',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

export const refundPayment = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const { amount } = req.body;
    const userId = (req as any).user?.id;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (!order.transactionId) {
      return res.status(400).json({ error: 'No payment transaction found for this order' });
    }

    if (order.paymentStatus !== 'PAID') {
      return res.status(400).json({ error: 'Order is not paid, cannot refund' });
    }

    const provider = getPaymentProvider(order.paymentMethod);
    const result = await provider.refund(order.transactionId, amount || order.totalAmount);

    if (result.success) {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: 'REFUNDED',
        },
      });
    }

    res.json(result);
  } catch (error) {
    console.error('Error refunding payment:', error);
    res.status(500).json({
      error: 'Failed to refund payment',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
