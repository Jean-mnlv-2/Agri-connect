import { createClient } from 'redis';
import { env } from './env';

const redisClient = createClient({
  url: env.REDIS_URL,
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));

// Only connect if not already connected
if (!redisClient.isOpen) {
  redisClient.connect().catch(console.error);
}

export default redisClient;
