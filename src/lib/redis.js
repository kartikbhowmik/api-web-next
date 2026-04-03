import { createClient } from "redis";
import { getEnv } from "./env";

const globalForRedis = globalThis;

globalForRedis.__redisClient = globalForRedis.__redisClient || null;

export async function getRedisClient() {
  if (globalForRedis.__redisClient?.isOpen) {
    return globalForRedis.__redisClient;
  }

  const { REDIS_URL } = getEnv();
  const client = createClient({
    url: REDIS_URL,
  });

  client.on("error", (error) => {
    console.error("Redis Client Error", error);
  });

  if (!client.isOpen) {
    await client.connect();
  }

  globalForRedis.__redisClient = client;
  return client;
}
