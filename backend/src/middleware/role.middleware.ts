import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/express';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

export const requireRole = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      if (!roles.includes(req.user.role)) {
        throw new ForbiddenError(
          `Access denied. Required roles: ${roles.join(', ')}`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const requireFarmer = requireRole('FARMER');
export const requireBuyer = requireRole('BUYER');
export const requireSupplier = requireRole('SUPPLIER');
export const requireDeliveryPartner = requireRole('DELIVERY_PARTNER');
export const requireAdmin = requireRole('ADMIN');

export const requireFarmerOrSupplier = requireRole('FARMER', 'SUPPLIER');
export const requireBuyerOrFarmer = requireRole('BUYER', 'FARMER');

export const requireAnyRole = requireRole(
  'FARMER',
  'BUYER',
  'SUPPLIER',
  'DELIVERY_PARTNER',
  'ADMIN'
);
