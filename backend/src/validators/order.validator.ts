import { z } from 'zod';

export const createOrderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().cuid(),
      quantity: z.number().positive(),
    })
  ).min(1),
  paymentMethod: z.enum([
    'MOBILE_MONEY_MTN',
    'MOBILE_MONEY_ORANGE',
    'MPESA',
    'CARD',
    'CASH_ON_DELIVERY',
  ]),
  deliveryAddress: z.string().min(5).max(500),
  pickupAddress: z.string().min(5).max(500),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
  ]),
});

export const orderFiltersSchema = z.object({
  status: z
    .enum([
      'PENDING',
      'CONFIRMED',
      'PROCESSING',
      'SHIPPED',
      'DELIVERED',
      'CANCELLED',
    ])
    .optional(),
  page: z.string().optional().transform((val) => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 10)),
});
