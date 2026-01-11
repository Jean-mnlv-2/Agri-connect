import { Request, Response, NextFunction } from 'express';
import redis from '../config/redis';
import { AuthRequest } from './auth.middleware';

const RATE_LIMITS: Record<string, number> = {
  FREE: 10,
  FARMER_PLUS: 50,
  BUSINESS: 200,
  ENTERPRISE: -1,
};

export const aiRateLimiter = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const userRole = req.user.role || 'FREE';
    const limit = RATE_LIMITS[userRole] || RATE_LIMITS.FREE;

    if (limit === -1) {
      return next();
    }

    const key = `ai_rate_limit:${req.user.id}`;
    const currentHour = new Date().toISOString().slice(0, 13);
    const fullKey = `${key}:${currentHour}`;

    const current = await redis.incr(fullKey);

    if (current === 1) {
      await redis.expire(fullKey, 3600);
    }

    if (current > limit) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        limit,
        resetAt: new Date(Date.now() + 3600000).toISOString(),
      });
    }

    res.setHeader('X-RateLimit-Limit', limit.toString());
    res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - current).toString());

    next();
  } catch (error) {
    console.error('Rate limiter error:', error);
    next();
  }
};
