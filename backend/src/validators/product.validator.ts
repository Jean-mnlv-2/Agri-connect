import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().min(10).max(2000),
  category: z.enum([
    'CEREALS',
    'LEGUMES',
    'TUBERS',
    'FRUITS',
    'VEGETABLES',
    'CASH_CROPS',
    'LIVESTOCK',
    'POULTRY',
    'FISH',
    'DAIRY',
    'SEEDS',
    'FERTILIZERS',
    'EQUIPMENT',
  ]),
  price: z.number().positive(),
  currency: z.string().default('XAF'),
  quantity: z.number().positive(),
  unit: z.string().min(1).max(20),
  location: z.string().min(2).max(200),
  country: z.string().min(2).max(100),
  isOrganic: z.boolean().default(false),
});

export const updateProductSchema = createProductSchema.partial();

export const productFiltersSchema = z.object({
  category: z
    .enum([
      'CEREALS',
      'LEGUMES',
      'TUBERS',
      'FRUITS',
      'VEGETABLES',
      'CASH_CROPS',
      'LIVESTOCK',
      'POULTRY',
      'FISH',
      'DAIRY',
      'SEEDS',
      'FERTILIZERS',
      'EQUIPMENT',
    ])
    .optional(),
  country: z.string().optional(),
  minPrice: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  maxPrice: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  isOrganic: z
    .string()
    .optional()
    .transform((val) => (val === 'true' ? true : val === 'false' ? false : undefined)),
  search: z.string().optional(),
  page: z.string().optional().transform((val) => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 10)),
  sortBy: z.string().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});
