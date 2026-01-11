import prisma from '../config/database';
import { PaginatedResponse, OrderFilters } from '../types';
import { generateOrderNumber } from '../utils/helpers';
import { Prisma } from '@prisma/client';

export class OrderService {
  async findAll(
    filters: OrderFilters,
    userId: string,
    userRole: string
  ): Promise<PaginatedResponse<any>> {
    const skip = (filters.page - 1) * filters.limit;

    let where: Prisma.OrderWhereInput = {};

    if (filters.status) {
      where.status = filters.status as any;
    }

    if (userRole === 'BUYER') {
      where.buyerId = userId;
    } else if (userRole === 'FARMER' || userRole === 'SUPPLIER') {
      where.items = {
        some: {
          product: {
            sellerId: userId,
          },
        },
      };
    } else if (userRole === 'DELIVERY_PARTNER') {
      where.delivery = {
        partner: userId,
      };
    }

    const [data, total] = await Promise.all([
      prisma.order.findMany({
        where,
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
          delivery: true,
        },
        skip,
        take: filters.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: filters.page,
        limit: filters.limit,
        totalPages: Math.ceil(total / filters.limit),
      },
    };
  }

  async findById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            country: true,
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
                    email: true,
                    phone: true,
                    country: true,
                  },
                },
              },
            },
          },
        },
        delivery: true,
      },
    });
  }

  async create(
    buyerId: string,
    data: {
      items: { productId: string; quantity: number }[];
      paymentMethod: string;
      deliveryAddress: string;
      pickupAddress: string;
    }
  ) {
    const products = await prisma.product.findMany({
      where: {
        id: {
          in: data.items.map((item) => item.productId),
        },
      },
    });

    if (products.length !== data.items.length) {
      throw new Error('Some products not found');
    }

    const orderItems = data.items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        throw new Error(`Product ${item.productId} not found`);
      }
      if (product.quantity < item.quantity) {
        throw new Error(`Insufficient quantity for product ${product.name}`);
      }
      return {
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
      };
    });

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const deliveryFee = this.calculateDeliveryFee(totalAmount);

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        buyerId,
        totalAmount: totalAmount + deliveryFee,
        paymentMethod: data.paymentMethod as any,
        items: {
          create: orderItems,
        },
        delivery: {
          create: {
            pickupAddress: data.pickupAddress,
            deliveryAddress: data.deliveryAddress,
            fee: deliveryFee,
          },
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        delivery: true,
      },
    });

    for (const item of data.items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: {
          quantity: {
            decrement: item.quantity,
          },
        },
      });
    }

    return order;
  }

  async updateStatus(id: string, status: string) {
    return prisma.order.update({
      where: { id },
      data: { status: status as any },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        delivery: true,
      },
    });
  }

  async cancel(id: string) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== 'PENDING') {
      throw new Error('Can only cancel pending orders');
    }

    for (const item of order.items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: {
          quantity: {
            increment: item.quantity,
          },
        },
      });
    }

    return prisma.order.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
  }

  private calculateDeliveryFee(orderAmount: number): number {
    if (orderAmount >= 100000) {
      return 0;
    } else if (orderAmount >= 50000) {
      return 2000;
    } else if (orderAmount >= 20000) {
      return 3000;
    } else {
      return 5000;
    }
  }
}
