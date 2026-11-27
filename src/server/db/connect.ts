import mongoose from "mongoose";
import { env } from "@/server/env";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

const holder = globalThis as typeof globalThis & { superAdminMongoose?: Cache };
const cache: Cache = holder.superAdminMongoose ?? { conn: null, promise: null };
holder.superAdminMongoose = cache;

export async function connectToDatabase() {
  if (cache.conn) return cache.conn;
  cache.promise ??= mongoose.connect(env.mongodbUri, {
    dbName: env.mongodbDbName,
    bufferCommands: false,
    serverSelectionTimeoutMS: 5000,
  });
  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
  return cache.conn;
}

export async function disconnectFromDatabase() {
  await mongoose.disconnect();
  cache.conn = null;
  cache.promise = null;
}
