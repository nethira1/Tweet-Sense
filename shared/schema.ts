import { pgTable, text, serial, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sentimentLogs = pgTable("sentiment_logs", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  sentiment: text("sentiment").notNull(), // "Positive" or "Negative"
  confidence: doublePrecision("confidence").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSentimentLogSchema = createInsertSchema(sentimentLogs).pick({
  text: true,
  sentiment: true,
  confidence: true,
});

export type InsertSentimentLog = z.infer<typeof insertSentimentLogSchema>;
export type SentimentLog = typeof sentimentLogs.$inferSelect;

export type SentimentResponse = {
  sentiment: "Positive" | "Negative";
  confidence: number;
};
