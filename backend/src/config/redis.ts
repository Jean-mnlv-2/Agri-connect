import { createClient } from 'redis';
import env from './env';

type RedisClient = ReturnType<typeof createClient>;

let redisClient: RedisClient | null = null;

export const connectRedis = async () => {
  if (!env.REDIS_URL) {
    console.warn('⚠️  Redis URL not provided. Running without cache.');
    return null;
  }

  try {
    redisClient = createClient({
      url: env.REDIS_URL,
    });

    redisClient.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    redisClient.on('connect', () => {
      console.log('✅ Redis connected successfully');
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    console.error('❌ Redis connection failed:', error);
    console.warn('⚠️  Continuing without Redis cache');
    return null;
  }
};

export const getRedisClient = (): RedisClient | null => {
  return redisClient;
};

export const disconnectRedis = async () => {
  if (redisClient) {
    await redisClient.quit();
  }
};
