import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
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

export const lineItemSchema = z.object({
  id: z.string(),
  description: z.string(),
  quantity: z.number().min(0),
  rate: z.number().min(0),
  amount: z.number(),
});

export type LineItem = z.infer<typeof lineItemSchema>;

export const proposals = pgTable("proposals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email").notNull(),
  status: text("status").notNull().default("draft"),
  lineItems: jsonb("line_items").notNull().default(sql`'[]'::jsonb`),
  notes: text("notes").notNull().default(""),
  total: integer("total").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  sentAt: timestamp("sent_at"),
  acceptedAt: timestamp("accepted_at"),
  clientToken: varchar("client_token"),
});

export const insertProposalSchema = createInsertSchema(proposals).omit({
  id: true,
  createdAt: true,
  sentAt: true,
  acceptedAt: true,
  clientToken: true,
}).extend({
  lineItems: z.array(lineItemSchema).default([]),
  status: z.enum(["draft", "sent", "accepted", "declined"]).default("draft"),
});

export const updateProposalSchema = insertProposalSchema.partial();

export type InsertProposal = z.infer<typeof insertProposalSchema>;
export type UpdateProposal = z.infer<typeof updateProposalSchema>;
export type Proposal = typeof proposals.$inferSelect & { lineItems: LineItem[] };

export type ProposalStatus = "draft" | "sent" | "accepted" | "declined";
