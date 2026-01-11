import prisma from '../config/database';
import redisClient from '../config/redis';
import { hashPassword, comparePassword } from '../utils/password.utils';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  generatePasswordResetToken,
  verifyPasswordResetToken,
} from '../utils/jwt.utils';
import {
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../utils/errors';
import { Role } from '@prisma/client';

interface RegisterData {
  email: string;
  phone: string;
  password: string;
  name: string;
  role: Role;
  country: string;
  locale?: string;
}

interface LoginData {
  email?: string;
  phone?: string;
  password: string;
}

interface UpdateProfileData {
  name?: string;
  locale?: string;
  region?: string;
  avatar?: string;
}

const REFRESH_TOKEN_PREFIX = 'refresh_token:';
const BLACKLIST_PREFIX = 'blacklist:';
const PASSWORD_RESET_PREFIX = 'password_reset:';

export class AuthService {
  async register(data: RegisterData) {
    const existingUserByEmail = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUserByEmail) {
      throw new ConflictError('Email already exists');
    }

    const existingUserByPhone = await prisma.user.findUnique({
      where: { phone: data.phone },
    });

    if (existingUserByPhone) {
      throw new ConflictError('Phone number already exists');
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        phone: data.phone,
        password: hashedPassword,
        name: data.name,
        role: data.role,
        country: data.country,
        locale: data.locale || 'fr',
      },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        country: true,
        locale: true,
        region: true,
        avatar: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken(user.id);

    await redisClient.setEx(
      `${REFRESH_TOKEN_PREFIX}${user.id}`,
      7 * 24 * 60 * 60,
      refreshToken
    );

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async login(data: LoginData) {
    if (!data.email && !data.phone) {
      throw new ValidationError('Email or phone is required');
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email || '' },
          { phone: data.phone || '' },
        ],
      },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isPasswordValid = await comparePassword(data.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken(user.id);

    await redisClient.setEx(
      `${REFRESH_TOKEN_PREFIX}${user.id}`,
      7 * 24 * 60 * 60,
      refreshToken
    );

    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken,
    };
  }

  async refreshAccessToken(token: string) {
    const decoded = verifyRefreshToken(token);

    const storedToken = await redisClient.get(
      `${REFRESH_TOKEN_PREFIX}${decoded.userId}`
    );

    if (!storedToken || storedToken !== token) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    const isBlacklisted = await redisClient.get(
      `${BLACKLIST_PREFIX}${token}`
    );

    if (isBlacklisted) {
      throw new UnauthorizedError('Token has been revoked');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return { accessToken };
  }

  async logout(userId: string, refreshToken: string) {
    await redisClient.del(`${REFRESH_TOKEN_PREFIX}${userId}`);

    await redisClient.setEx(
      `${BLACKLIST_PREFIX}${refreshToken}`,
      7 * 24 * 60 * 60,
      'true'
    );

    return { message: 'Logged out successfully' };
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        country: true,
        locale: true,
        region: true,
        avatar: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  async updateProfile(userId: string, data: UpdateProfileData) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.locale && { locale: data.locale }),
        ...(data.region && { region: data.region }),
        ...(data.avatar && { avatar: data.avatar }),
      },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        country: true,
        locale: true,
        region: true,
        avatar: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async requestPasswordReset(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return { message: 'If the email exists, a reset link has been sent' };
    }

    const resetToken = generatePasswordResetToken(user.id);

    await redisClient.setEx(
      `${PASSWORD_RESET_PREFIX}${user.id}`,
      15 * 60,
      resetToken
    );

    return {
      message: 'If the email exists, a reset link has been sent',
      resetToken,
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const decoded = verifyPasswordResetToken(token);

    const storedToken = await redisClient.get(
      `${PASSWORD_RESET_PREFIX}${decoded.userId}`
    );

    if (!storedToken || storedToken !== token) {
      throw new UnauthorizedError('Invalid or expired reset token');
    }

    const hashedPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: decoded.userId },
      data: { password: hashedPassword },
    });

    await redisClient.del(`${PASSWORD_RESET_PREFIX}${decoded.userId}`);

    await redisClient.del(`${REFRESH_TOKEN_PREFIX}${decoded.userId}`);

    return { message: 'Password reset successfully' };
  }
}

export default new AuthService();
