import prisma from '../config/database';
import redis from '../config/redis';
import { PaginatedResponse, ProductFilters } from '../types';
import { Prisma } from '@prisma/client';
import { generateCacheKey } from '../utils/helpers';

export class ProductService {
  private readonly CACHE_TTL = 300;

  async findAll(filters: ProductFilters): Promise<PaginatedResponse<any>> {
    const cacheKey = generateCacheKey('products:list', filters);

    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const where: Prisma.ProductWhereInput = {
      isAvailable: true,
    };

    if (filters.category) {
      where.category = filters.category as any;
    }

    if (filters.country) {
      where.country = filters.country;
    }

    if (filters.isOrganic !== undefined) {
      where.isOrganic = filters.isOrganic;
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) {
        where.price.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        where.price.lte = filters.maxPrice;
      }
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const skip = (filters.page - 1) * filters.limit;

    const [data, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          seller: {
            select: {
              id: true,
              name: true,
              avatar: true,
              country: true,
              region: true,
            },
          },
        },
        skip,
        take: filters.limit,
        orderBy: { [filters.sortBy]: filters.sortOrder },
      }),
      prisma.product.count({ where }),
    ]);

    const result = {
      data,
      meta: {
        total,
        page: filters.page,
        limit: filters.limit,
        totalPages: Math.ceil(total / filters.limit),
      },
    };

    await redis.setEx(cacheKey, this.CACHE_TTL, JSON.stringify(result));

    return result;
  }

  async findById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            avatar: true,
            email: true,
            phone: true,
            country: true,
            region: true,
          },
        },
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  }

  async create(data: Prisma.ProductCreateInput) {
    const product = await prisma.product.create({
      data,
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    await this.invalidateCache();
    return product;
  }

  async update(id: string, data: Prisma.ProductUpdateInput) {
    const product = await prisma.product.update({
      where: { id },
      data,
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    await this.invalidateCache();
    return product;
  }

  async delete(id: string) {
    const product = await prisma.product.delete({
      where: { id },
    });

    await this.invalidateCache();
    return product;
  }

  async getCategories() {
    return [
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
    ];
  }

  async findNearby(country: string, region?: string) {
    const where: Prisma.ProductWhereInput = {
      country,
      isAvailable: true,
    };

    if (region) {
      where.seller = {
        region,
      };
    }

    return prisma.product.findMany({
      where,
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            avatar: true,
            region: true,
          },
        },
      },
      take: 20,
      orderBy: { createdAt: 'desc' },
    });
  }

  private async invalidateCache() {
    const keys = await redis.keys('products:list:*');
    if (keys.length > 0) {
      await redis.del(keys);
    }
  }
}
