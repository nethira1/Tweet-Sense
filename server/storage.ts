import { sentimentLogs, type InsertSentimentLog, type SentimentLog } from "@shared/schema";
import { db } from "./db";

export interface IStorage {
  createSentimentLog(log: InsertSentimentLog): Promise<SentimentLog>;
}

export class DatabaseStorage implements IStorage {
  async createSentimentLog(log: InsertSentimentLog): Promise<SentimentLog> {
    const [entry] = await db.insert(sentimentLogs).values(log).returning();
    return entry;
  }
}

export const storage = new DatabaseStorage();
