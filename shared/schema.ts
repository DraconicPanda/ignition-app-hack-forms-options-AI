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

export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company").notNull().default(""),
  phone: text("phone").notNull().default(""),
  status: text("status").notNull().default("prospect"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
}).extend({
  status: z.enum(["prospect", "client", "inactive"]).default("prospect"),
});

export const updateClientSchema = insertClientSchema.partial();

export type InsertClient = z.infer<typeof insertClientSchema>;
export type UpdateClient = z.infer<typeof updateClientSchema>;
export type Client = typeof clients.$inferSelect;
export type ClientStatus = "prospect" | "client" | "inactive";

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
  clientId: varchar("client_id"),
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
  clientId: z.string().optional().nullable(),
});

export const updateProposalSchema = insertProposalSchema.partial();

export type InsertProposal = z.infer<typeof insertProposalSchema>;
export type UpdateProposal = z.infer<typeof updateProposalSchema>;
export type Proposal = typeof proposals.$inferSelect & { lineItems: LineItem[] };
export type ProposalStatus = "draft" | "sent" | "accepted" | "declined";

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  proposalId: varchar("proposal_id"),
  clientId: varchar("client_id"),
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email").notNull(),
  amount: integer("amount").notNull(),
  status: text("status").notNull().default("unpaid"),
  dueDate: text("due_date").notNull(),
  paidAt: timestamp("paid_at"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
  paidAt: true,
}).extend({
  status: z.enum(["unpaid", "paid", "overdue", "void"]).default("unpaid"),
  proposalId: z.string().optional().nullable(),
  clientId: z.string().optional().nullable(),
});

export const updateInvoiceSchema = insertInvoiceSchema.partial();

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type UpdateInvoice = z.infer<typeof updateInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type InvoiceStatus = "unpaid" | "paid" | "overdue" | "void";

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").notNull(),
  clientId: varchar("client_id"),
  clientName: text("client_name").notNull(),
  amount: integer("amount").notNull(),
  method: text("method").notNull().default("bank_transfer"),
  reference: text("reference").notNull().default(""),
  paidAt: timestamp("paid_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
}).extend({
  method: z.enum(["bank_transfer", "credit_card", "check", "cash", "other"]).default("bank_transfer"),
  clientId: z.string().optional().nullable(),
});

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;
export type PaymentMethod = "bank_transfer" | "credit_card" | "check" | "cash" | "other";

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

export interface Form {
  id: string;
  name: string;
  description: string;
  introMessage: string;
  completionMessage: string;
  questions: Question[];
  createdAt: Date;
  updatedAt: Date;
}

export interface InsertForm {
  name: string;
  description: string;
  introMessage?: string;
  completionMessage?: string;
  questions?: Question[];
}

export const insertFormSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  introMessage: z.string().default(""),
  completionMessage: z.string().default(""),
  questions: z.array(questionSchema).default([]),
});

export interface FormResponse {
  id: string;
  formId: string;
  answers: Record<string, string | string[]>;
  completed: boolean;
  submittedAt: Date;
}

export interface InsertFormResponse {
  formId: string;
  answers: Record<string, string | string[]>;
  completed: boolean;
}

export const insertFormResponseSchema = z.object({
  formId: z.string(),
  answers: z.record(z.union([z.string(), z.array(z.string())])).default({}),
  completed: z.boolean().default(false),
});
