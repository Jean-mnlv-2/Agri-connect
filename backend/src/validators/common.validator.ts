import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 10)),
});

export const idParamSchema = z.object({
  id: z.string().cuid(),
});
