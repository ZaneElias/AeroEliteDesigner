import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Aircraft design parameters schema - constrained to supported viewer types
export const aircraftParametersSchema = z.object({
  componentType: z.enum(["wing", "fuselage", "complete"]),
  sweep: z.number().optional(),
  span: z.number().optional(),
  chord: z.number().optional(),
  length: z.number().optional(),
  diameter: z.number().optional(),
  thickness: z.number().optional(),
  material: z.string().optional(),
  thrust: z.number().optional(),
  count: z.number().optional(),
});

export type AircraftParameters = z.infer<typeof aircraftParametersSchema>;

// Full component types for future expansion
export type AllComponentTypes = "wing" | "fuselage" | "engine" | "tail" | "landing_gear" | "complete";

// API request/response types
export const extractParametersRequestSchema = z.object({
  prompt: z.string().min(1).max(1000),
});

export type ExtractParametersRequest = z.infer<typeof extractParametersRequestSchema>;

export interface ExtractParametersResponse {
  parameters: AircraftParameters;
  explanation: string;
}
