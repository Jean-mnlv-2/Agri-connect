import prisma from '../config/database';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export class AuthService {
  async register(data: {
    email: string;
    phone: string;
    password: string;
    name: string;
    role: string;
    country: string;
    locale?: string;
    region?: string;
  }) {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: data.email }, { phone: data.phone }],
      },
    });

    if (existingUser) {
      throw new Error('Email or phone already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        phone: data.phone,
        password: hashedPassword,
        name: data.name,
        role: data.role as any,
        country: data.country,
        locale: data.locale || 'fr',
        region: data.region,
      },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        country: true,
        region: true,
        locale: true,
        isVerified: true,
        createdAt: true,
      },
    });

    const token = this.generateToken(user.id, user.email, user.role);

    return { user, token };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    const token = this.generateToken(user.id, user.email, user.role);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        country: user.country,
        region: user.region,
        locale: user.locale,
        avatar: user.avatar,
        isVerified: user.isVerified,
      },
      token,
    };
  }

  async getProfile(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        locale: true,
        region: true,
        country: true,
        avatar: true,
        isVerified: true,
        subscription: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  private generateToken(userId: string, email: string, role: string): string {
    return jwt.sign({ userId, email, role }, env.JWT_SECRET, {
      expiresIn: '30d',
    });
  }
}
