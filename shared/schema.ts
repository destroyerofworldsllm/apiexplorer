import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, boolean, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const apiConfigurations = pgTable("api_configurations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  baseUrl: text("base_url").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  icon: text("icon").notNull(),
  rating: integer("rating").default(5),
  authType: text("auth_type").notNull().default("none"), // none, api_key, bearer_token, basic_auth
  authConfig: jsonb("auth_config").$type<{
    apiKey?: string;
    headerName?: string;
    username?: string;
    password?: string;
    token?: string;
  }>(),
  customHeaders: jsonb("custom_headers").$type<Record<string, string>>(),
  endpoints: jsonb("endpoints").$type<{
    name: string;
    path: string;
    method: string;
    icon: string;
    description?: string;
  }[]>().notNull(),
  isPublic: boolean("is_public").default(true),
  requiresAuth: boolean("requires_auth").default(false),
  rateLimited: boolean("rate_limited").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const apiResponses = pgTable("api_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  apiId: varchar("api_id").references(() => apiConfigurations.id),
  endpoint: text("endpoint").notNull(),
  method: text("method").notNull(),
  statusCode: integer("status_code").notNull(),
  responseData: jsonb("response_data"),
  responseHeaders: jsonb("response_headers").$type<Record<string, string>>(),
  responseTime: integer("response_time"), // in milliseconds
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertApiConfigurationSchema = createInsertSchema(apiConfigurations).omit({
  id: true,
  createdAt: true,
});

export const insertApiResponseSchema = createInsertSchema(apiResponses).omit({
  id: true,
  createdAt: true,
});

export const executeApiSchema = z.object({
  apiId: z.string(),
  endpoint: z.string(),
  method: z.string().default("GET"),
  customHeaders: z.record(z.string()).optional(),
  body: z.any().optional(),
});

export type InsertApiConfiguration = z.infer<typeof insertApiConfigurationSchema>;
export type ApiConfiguration = typeof apiConfigurations.$inferSelect;
export type InsertApiResponse = z.infer<typeof insertApiResponseSchema>;
export type ApiResponse = typeof apiResponses.$inferSelect;
export type ExecuteApiRequest = z.infer<typeof executeApiSchema>;
