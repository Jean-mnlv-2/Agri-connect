import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { DeliveryService } from '../services/delivery.service';
import { paginationSchema, idParamSchema } from '../validators/common.validator';
import { z } from 'zod';

const deliveryService = new DeliveryService();

const assignPartnerSchema = z.object({
  partnerId: z.string().cuid(),
});

const updateStatusSchema = z.object({
  status: z.enum([
    'PENDING',
    'PICKED_UP',
    'IN_TRANSIT',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'FAILED',
  ]),
});

const updateTrackingSchema = z.object({
  trackingNumber: z.string().min(5).max(50),
});

export class DeliveryController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const { page, limit } = paginationSchema.parse(req.query);
      const result = await deliveryService.findAll(page, limit);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const delivery = await deliveryService.findById(id);

      if (!delivery) {
        return res.status(404).json({ error: 'Delivery not found' });
      }

      res.json(delivery);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async assignPartner(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const { partnerId } = assignPartnerSchema.parse(req.body);

      const delivery = await deliveryService.assignPartner(id, partnerId);
      res.json(delivery);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async updateStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const { status } = updateStatusSchema.parse(req.body);

      const delivery = await deliveryService.updateStatus(id, status);
      res.json(delivery);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async updateTracking(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const { trackingNumber } = updateTrackingSchema.parse(req.body);

      const delivery = await deliveryService.updateTracking(id, trackingNumber);
      res.json(delivery);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
