import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { UserService } from '../services/user.service';
import { updateUserSchema } from '../validators/user.validator';
import { paginationSchema, idParamSchema } from '../validators/common.validator';

const userService = new UserService();

export class UserController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const { page, limit } = paginationSchema.parse(req.query);
      const result = await userService.findAll(page, limit);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);

      if (req.user?.role !== 'ADMIN' && req.user?.id !== id) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const user = await userService.findById(id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);

      if (req.user?.role !== 'ADMIN' && req.user?.id !== id) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const data = updateUserSchema.parse(req.body);
      const user = await userService.update(id, data);

      res.json(user);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      await userService.delete(id);
      res.json({ message: 'User deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getUserProducts(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const { page, limit } = paginationSchema.parse(req.query);
      const result = await userService.getUserProducts(id, page, limit);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getUserOrders(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);

      if (req.user?.role !== 'ADMIN' && req.user?.id !== id) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const { page, limit } = paginationSchema.parse(req.query);
      const result = await userService.getUserOrders(id, page, limit);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
