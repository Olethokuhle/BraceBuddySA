import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Business Layer: User management schema for braces support application
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Data Layer: Query storage for braces support interactions
export const bracesQueries = pgTable("braces_queries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  query: text("query").notNull(),
  response: jsonb("response"),
  severity: text("severity"),
  offline: text("offline").default("false"),
  culturalContext: text("cultural_context"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertBracesQuerySchema = createInsertSchema(bracesQueries).omit({
  id: true,
  timestamp: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type BracesQuery = typeof bracesQueries.$inferSelect;
export type InsertBracesQuery = z.infer<typeof insertBracesQuerySchema>;
