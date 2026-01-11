import prisma from '../config/database';
import { Prisma } from '@prisma/client';

export class DeliveryService {
  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.delivery.findMany({
        include: {
          order: {
            include: {
              buyer: {
                select: {
                  id: true,
                  name: true,
                  phone: true,
                },
              },
              items: {
                include: {
                  product: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.delivery.count(),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    return prisma.delivery.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            buyer: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
            items: {
              include: {
                product: {
                  include: {
                    seller: {
                      select: {
                        id: true,
                        name: true,
                        phone: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async assignPartner(id: string, partnerId: string) {
    return prisma.delivery.update({
      where: { id },
      data: {
        partner: partnerId,
        status: 'PICKED_UP',
      },
    });
  }

  async updateStatus(id: string, status: string) {
    const updateData: Prisma.DeliveryUpdateInput = {
      status: status as any,
    };

    if (status === 'DELIVERED') {
      updateData.actualDate = new Date();
    }

    return prisma.delivery.update({
      where: { id },
      data: updateData,
    });
  }

  async updateTracking(id: string, trackingNumber: string) {
    return prisma.delivery.update({
      where: { id },
      data: { trackingNumber },
    });
  }
}
