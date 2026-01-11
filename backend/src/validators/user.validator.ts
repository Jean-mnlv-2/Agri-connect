import { z } from 'zod';

export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  region: z.string().optional(),
  avatar: z.string().url().optional(),
  locale: z.enum(['fr', 'en', 'ar']).optional(),
});
