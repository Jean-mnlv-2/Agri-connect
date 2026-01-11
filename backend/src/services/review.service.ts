import prisma from '../config/database';

export class ReviewService {
  async findByProduct(productId: string) {
    return prisma.review.findMany({
      where: { productId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, productId: string, rating: number, comment?: string) {
    const hasOrdered = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: {
          buyerId: userId,
          status: 'DELIVERED',
        },
      },
    });

    if (!hasOrdered) {
      throw new Error('You can only review products you have purchased');
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        userId,
        productId,
      },
    });

    if (existingReview) {
      throw new Error('You have already reviewed this product');
    }

    return prisma.review.create({
      data: {
        userId,
        productId,
        rating,
        comment,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });
  }

  async delete(id: string) {
    return prisma.review.delete({
      where: { id },
    });
  }
}
