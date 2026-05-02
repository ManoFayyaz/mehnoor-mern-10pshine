const { Ratelimit } = require('@upstash/ratelimit');
const { Redis } = require('@upstash/redis');
const logger = require('./logger');

const ratelimit = new Ratelimit({
  redis: new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  }),
  limiter: Ratelimit.slidingWindow(50, '1 m'),
  analytics: true,
});

const rateLimitMiddleware = async (req, res, next) => {
  try {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const { success, limit, remaining } = await ratelimit.limit(ip);

    res.setHeader('X-RateLimit-Limit', limit);
    res.setHeader('X-RateLimit-Remaining', remaining);

    if (!success) {
      logger.warn({ ip }, 'Rate limit exceeded');
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again after a minute',
      });
    }
    next();
  } catch (err) {
    logger.error({ err }, 'Rate limit error');
    next();
  }
};

module.exports = rateLimitMiddleware;