import { MongoClient } from "mongodb";

// اتصال بین درخواست‌ها نگه داشته می‌شود تا Vercel هر بار اتصال تازه نسازد
const g = globalThis as unknown as { mongo?: Promise<MongoClient> };

export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  g.mongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 8000 }).connect().catch((e) => {
    g.mongo = undefined;
    throw e;
  });
  return (await g.mongo).db(process.env.MONGODB_DB || "aurum");
}
