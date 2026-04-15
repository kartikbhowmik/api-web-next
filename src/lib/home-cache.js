import { getRedisClient } from "@/lib/redis";

export const HOME_CACHE_KEYS = {
  all: "home:all",
  pyqs: "home:pyqs",
  blogs: "home:blogs",
  courses: "home:courses",
};

export const HOME_CACHE_TTL_SECONDS = {
  all: 60 * 60 * 24,
  pyqs: 60 * 60 * 24 * 10,
  blogs: 60 * 60 * 24,
  courses: 60 * 60 * 24 * 10,
};

async function getParsedCacheValue(key) {
  const redis = await getRedisClient();
  const cached = await redis.get(key);

  if (!cached) {
    return null;
  }

  try {
    return JSON.parse(cached);
  } catch (error) {
    console.error(`Failed to parse Redis cache for key: ${key}`, error);
    await redis.del(key);
    return null;
  }
}

async function setCacheValue(key, ttl, value) {
  const redis = await getRedisClient();
  await redis.set(key, JSON.stringify(value), { EX: ttl });
}

export async function getHomeAllCache() {
  return getParsedCacheValue(HOME_CACHE_KEYS.all);
}

export async function setHomeAllCache(value) {
  await setCacheValue(HOME_CACHE_KEYS.all, HOME_CACHE_TTL_SECONDS.all, value);
}

export async function getHomeSectionCache(sectionKey) {
  return getParsedCacheValue(sectionKey);
}

export async function setHomeSectionCache(sectionKey, value) {
  const ttl = HOME_CACHE_TTL_SECONDS[sectionKey.split(":")[1]];

  if (!ttl) {
    throw new Error(`Unsupported home cache section key: ${sectionKey}`);
  }

  await setCacheValue(sectionKey, ttl, value);
}

export async function invalidateHomeCache() {
  const redis = await getRedisClient();
  await redis.del(
    HOME_CACHE_KEYS.all,
    HOME_CACHE_KEYS.pyqs,
    HOME_CACHE_KEYS.blogs,
    HOME_CACHE_KEYS.courses,
  );
}
