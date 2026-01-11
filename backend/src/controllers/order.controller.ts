import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { OrderService } from '../services/order.service';
import {
  createOrderSchema,
  updateOrderStatusSchema,
  orderFiltersSchema,
} from '../validators/order.validator';
import { idParamSchema } from '../validators/common.validator';

const orderService = new OrderService();

export class OrderController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const filters = orderFiltersSchema.parse(req.query);
      const result = await orderService.findAll(
        filters,
        req.user!.id,
        req.user!.role
      );
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const order = await orderService.findById(id);

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      const canAccess =
        req.user?.role === 'ADMIN' ||
        order.buyerId === req.user?.id ||
        order.items.some((item) => item.product.sellerId === req.user?.id) ||
        (order.delivery && order.delivery.partner === req.user?.id);

      if (!canAccess) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      res.json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const data = createOrderSchema.parse(req.body);
      const order = await orderService.create(req.user!.id, data);
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async updateStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const { status } = updateOrderStatusSchema.parse(req.body);

      const order = await orderService.findById(id);

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      const canUpdate =
        req.user?.role === 'ADMIN' ||
        order.items.some((item) => item.product.sellerId === req.user?.id);

      if (!canUpdate) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const updated = await orderService.updateStatus(id, status);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async cancel(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const order = await orderService.findById(id);

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      if (req.user?.role !== 'ADMIN' && order.buyerId !== req.user?.id) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const cancelled = await orderService.cancel(id);
      res.json(cancelled);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
