import mongoose from "mongoose";
import { getEnv } from "./env";

const globalForMongoose = globalThis;

globalForMongoose.__mongoose = globalForMongoose.__mongoose || { conn: null, promise: null };

export async function connectToDatabase() {
  if (globalForMongoose.__mongoose.conn) {
    return globalForMongoose.__mongoose.conn;
  }

  if (!globalForMongoose.__mongoose.promise) {
    const { MONGODB_URI } = getEnv();
    globalForMongoose.__mongoose.promise = mongoose.connect(MONGODB_URI, {
      autoIndex: true,
      bufferCommands: false,
    });
  }

  globalForMongoose.__mongoose.conn = await globalForMongoose.__mongoose.promise;
  return globalForMongoose.__mongoose.conn;
}
