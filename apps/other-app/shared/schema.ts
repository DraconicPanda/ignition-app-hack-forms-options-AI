import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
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

export const questionTypeEnum = z.enum(["short_text", "long_text", "single_choice", "multiple_choice"]);
export type QuestionType = z.infer<typeof questionTypeEnum>;

export const questionSchema = z.object({
  id: z.string(),
  question: z.string(),
  type: questionTypeEnum,
  required: z.boolean(),
  options: z.array(z.string()).optional(),
});

export type Question = z.infer<typeof questionSchema>;

export const forms = pgTable("forms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  introMessage: text("intro_message").notNull().default(""),
  completionMessage: text("completion_message").notNull().default(""),
  questions: jsonb("questions").$type<Question[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertFormSchema = createInsertSchema(forms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertForm = z.infer<typeof insertFormSchema>;
export type Form = typeof forms.$inferSelect;

export const formResponses = pgTable("form_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  formId: varchar("form_id").notNull(),
  answers: jsonb("answers").$type<Record<string, string | string[]>>().notNull().default({}),
  completed: boolean("completed").notNull().default(false),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
});

export const insertFormResponseSchema = createInsertSchema(formResponses).omit({
  id: true,
  submittedAt: true,
});

export type InsertFormResponse = z.infer<typeof insertFormResponseSchema>;
export type FormResponse = typeof formResponses.$inferSelect;

export const proposalServiceSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["recurring", "one_off", "deposit"]),
  billingType: z.enum(["on_acceptance", "on_completion"]),
  price: z.number(),
  quantity: z.number(),
  billingMode: z.enum(["automatic", "manual"]),
  optional: z.boolean(),
});

export type ProposalService = z.infer<typeof proposalServiceSchema>;

export const proposalDocumentSchema = z.object({
  id: z.string(),
  name: z.string(),
  mustSign: z.boolean(),
});

export type ProposalDocument = z.infer<typeof proposalDocumentSchema>;

export const proposals = pgTable("proposals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().default("Untitled Proposal"),
  client: text("client").notNull().default(""),
  status: text("status").notNull().default("draft"),
  startDate: text("start_date"),
  endDate: text("end_date"),
  value: integer("value").notNull().default(0),
  autoExpire: boolean("auto_expire").notNull().default(true),
  autoExpireDays: integer("auto_expire_days").notNull().default(14),
  contractStartType: text("contract_start_type").notNull().default("on_acceptance"),
  contractStartDate: text("contract_start_date"),
  contractLength: integer("contract_length").notNull().default(12),
  services: jsonb("services").$type<ProposalService[]>().notNull().default([]),
  paymentMethods: jsonb("payment_methods").$type<string[]>().notNull().default(["credit_debit"]),
  requirePaymentDetails: boolean("require_payment_details").notNull().default(true),
  termsContent: text("terms_content").notNull().default(""),
  documents: jsonb("documents").$type<ProposalDocument[]>().notNull().default([]),
  presentationEmail: text("presentation_email").notNull().default(""),
  presentationIntro: text("presentation_intro").notNull().default(""),
  presentationNextSteps: text("presentation_next_steps").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProposalSchema = createInsertSchema(proposals).omit({
  id: true,
  createdAt: true,
});

export type InsertProposal = z.infer<typeof insertProposalSchema>;
export type Proposal = typeof proposals.$inferSelect;

export const serviceItems = pgTable("service_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull().default("Other"),
  description: text("description").notNull().default(""),
  priceType: text("price_type").notNull().default("fixed"),
  billingMode: text("billing_mode").notNull().default("automatic"),
  price: integer("price").notNull().default(0),
  state: text("state").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertServiceItemSchema = createInsertSchema(serviceItems).omit({
  id: true,
  createdAt: true,
});

export type InsertServiceItem = z.infer<typeof insertServiceItemSchema>;
export type ServiceItem = typeof serviceItems.$inferSelect;
