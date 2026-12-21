/**
 * Unified Cache Utility for Node.js (Astrology - run/backend):
 * Uses Redis when REDIS_URL is configured and `ioredis` or `redis` is installed,
 * with automatic in-memory LRU fallback (zero setup required locally).
 */

const MAX_ENTRIES = parseInt(process.env.CACHE_MAX_ENTRIES || '256', 10);
const DEFAULT_TTL = parseInt(process.env.CACHE_DEFAULT_TTL || '60', 10);

const memoryCache = new Map();
let redisClient = null;
let redisInitAttempted = false;
let redisError = null;

function getRedis() {
  if (redisInitAttempted) return redisClient;
  redisInitAttempted = true;

  const redisUrl = (process.env.REDIS_URL || '').trim();
  if (!redisUrl) return null;

  try {
    const Redis = require('ioredis');
    redisClient = new Redis(redisUrl, {
      connectTimeout: 1500,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });
    redisClient.on('error', (err) => {
      redisError = err.message;
    });
    console.log('[CACHE] Redis client initialized');
  } catch (err) {
    redisError = err.message;
    redisClient = null;
    console.log('[CACHE] Redis unavailable; using in-memory LRU fallback.');
  }
  return redisClient;
}

function makeKey(namespace, key) {
  return `astro:${namespace}:${key}`;
}

async function cacheGet(namespace, key) {
  const fullKey = makeKey(namespace, key);
  const client = getRedis();
  if (client && client.status === 'ready') {
    try {
      const raw = await client.get(fullKey);
      if (raw !== null) return JSON.parse(raw);
    } catch (_) {}
  }

  const entry = memoryCache.get(fullKey);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    memoryCache.delete(fullKey);
    return null;
  }
  // Refresh LRU position
  memoryCache.delete(fullKey);
  memoryCache.set(fullKey, entry);
  return entry.value;
}

async function cacheSet(namespace, key, value, ttlSeconds = DEFAULT_TTL) {
  const fullKey = makeKey(namespace, key);
  const client = getRedis();
  if (client && client.status === 'ready') {
    try {
      await client.set(fullKey, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (_) {}
  }

  if (memoryCache.has(fullKey)) memoryCache.delete(fullKey);
  memoryCache.set(fullKey, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  while (memoryCache.size > MAX_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    memoryCache.delete(oldestKey);
  }
}

function cacheStatus() {
  const client = getRedis();
  return {
    backend: client && client.status === 'ready' ? 'redis' : 'in-memory-lru',
    redis_configured: Boolean((process.env.REDIS_URL || '').trim()),
    redis_connected: Boolean(client && client.status === 'ready'),
    redis_error: redisError,
    memory_entries: memoryCache.size,
    memory_max_entries: MAX_ENTRIES,
  };
}

/**
 * Express middleware: caches public GET JSON responses for `ttlSeconds`.
 * Automatically skips non-GET requests and authenticated requests.
 */
function cacheGetMiddleware(namespace, ttlSeconds = 60) {
  return async (req, res, next) => {
    if (req.method !== 'GET' || req.headers.authorization) {
      return next();
    }

    const key = req.originalUrl || req.url;
    try {
      const cached = await cacheGet(namespace, key);
      if (cached !== null) {
        res.setHeader('X-Cache', 'HIT');
        return res.json(cached);
      }
    } catch (_) {}

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        res.setHeader('X-Cache', 'MISS');
        cacheSet(namespace, key, body, ttlSeconds).catch(() => {});
      }
      return originalJson(body);
    };
    next();
  };
}

module.exports = {
  cacheGet,
  cacheSet,
  cacheStatus,
  cacheGetMiddleware,
};
