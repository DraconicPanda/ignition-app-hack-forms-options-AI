import { type User, type InsertUser, type Form, type InsertForm, type FormResponse, type InsertFormResponse, type Proposal, type InsertProposal, type ServiceItem, type InsertServiceItem, users, forms, formResponses, proposals, serviceItems } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getForms(): Promise<Form[]>;
  getForm(id: string): Promise<Form | undefined>;
  createForm(form: InsertForm): Promise<Form>;
  updateForm(id: string, form: Partial<InsertForm>): Promise<Form | undefined>;
  deleteForm(id: string): Promise<void>;
  duplicateForm(id: string): Promise<Form | undefined>;

  getFormResponses(formId: string): Promise<FormResponse[]>;
  createFormResponse(response: InsertFormResponse): Promise<FormResponse>;
  getResponseCounts(): Promise<Record<string, { completed: number; awaiting: number; lastResponse: string | null }>>;

  getProposals(): Promise<Proposal[]>;
  getProposal(id: string): Promise<Proposal | undefined>;
  createProposal(proposal: InsertProposal): Promise<Proposal>;
  updateProposal(id: string, proposal: Partial<InsertProposal>): Promise<Proposal | undefined>;
  deleteProposal(id: string): Promise<void>;

  getServiceItems(): Promise<ServiceItem[]>;
  getServiceItem(id: string): Promise<ServiceItem | undefined>;
  createServiceItem(item: InsertServiceItem): Promise<ServiceItem>;
  updateServiceItem(id: string, item: Partial<InsertServiceItem>): Promise<ServiceItem | undefined>;
  deleteServiceItem(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getForms(): Promise<Form[]> {
    return db.select().from(forms).orderBy(desc(forms.createdAt));
  }

  async getForm(id: string): Promise<Form | undefined> {
    const [form] = await db.select().from(forms).where(eq(forms.id, id));
    return form;
  }

  async createForm(form: InsertForm): Promise<Form> {
    const [created] = await db.insert(forms).values(form).returning();
    return created;
  }

  async updateForm(id: string, form: Partial<InsertForm>): Promise<Form | undefined> {
    const [updated] = await db
      .update(forms)
      .set({ ...form, updatedAt: new Date() })
      .where(eq(forms.id, id))
      .returning();
    return updated;
  }

  async deleteForm(id: string): Promise<void> {
    await db.delete(formResponses).where(eq(formResponses.formId, id));
    await db.delete(forms).where(eq(forms.id, id));
  }

  async duplicateForm(id: string): Promise<Form | undefined> {
    const original = await this.getForm(id);
    if (!original) return undefined;
    return this.createForm({
      name: `${original.name} (Copy)`,
      description: original.description,
      introMessage: original.introMessage,
      completionMessage: original.completionMessage,
      questions: original.questions,
    });
  }

  async getFormResponses(formId: string): Promise<FormResponse[]> {
    return db.select().from(formResponses).where(eq(formResponses.formId, formId)).orderBy(desc(formResponses.submittedAt));
  }

  async createFormResponse(response: InsertFormResponse): Promise<FormResponse> {
    const [created] = await db.insert(formResponses).values(response).returning();
    return created;
  }

  async getResponseCounts(): Promise<Record<string, { completed: number; awaiting: number; lastResponse: string | null }>> {
    const allResponses = await db.select().from(formResponses);
    const counts: Record<string, { completed: number; awaiting: number; lastResponse: string | null }> = {};

    for (const r of allResponses) {
      if (!counts[r.formId]) {
        counts[r.formId] = { completed: 0, awaiting: 0, lastResponse: null };
      }
      if (r.completed) {
        counts[r.formId].completed++;
      } else {
        counts[r.formId].awaiting++;
      }
      const submittedStr = r.submittedAt?.toISOString() || null;
      if (submittedStr && (!counts[r.formId].lastResponse || submittedStr > counts[r.formId].lastResponse!)) {
        counts[r.formId].lastResponse = submittedStr;
      }
    }

    return counts;
  }

  async getProposals(): Promise<Proposal[]> {
    return db.select().from(proposals).orderBy(desc(proposals.createdAt));
  }

  async getProposal(id: string): Promise<Proposal | undefined> {
    const [proposal] = await db.select().from(proposals).where(eq(proposals.id, id));
    return proposal;
  }

  async createProposal(proposal: InsertProposal): Promise<Proposal> {
    const [created] = await db.insert(proposals).values(proposal).returning();
    return created;
  }

  async updateProposal(id: string, proposal: Partial<InsertProposal>): Promise<Proposal | undefined> {
    const [updated] = await db
      .update(proposals)
      .set(proposal)
      .where(eq(proposals.id, id))
      .returning();
    return updated;
  }

  async deleteProposal(id: string): Promise<void> {
    await db.delete(proposals).where(eq(proposals.id, id));
  }

  async getServiceItems(): Promise<ServiceItem[]> {
    return db.select().from(serviceItems).orderBy(serviceItems.name);
  }

  async getServiceItem(id: string): Promise<ServiceItem | undefined> {
    const [item] = await db.select().from(serviceItems).where(eq(serviceItems.id, id));
    return item;
  }

  async createServiceItem(item: InsertServiceItem): Promise<ServiceItem> {
    const [created] = await db.insert(serviceItems).values(item).returning();
    return created;
  }

  async updateServiceItem(id: string, item: Partial<InsertServiceItem>): Promise<ServiceItem | undefined> {
    const [updated] = await db
      .update(serviceItems)
      .set(item)
      .where(eq(serviceItems.id, id))
      .returning();
    return updated;
  }

  async deleteServiceItem(id: string): Promise<void> {
    await db.delete(serviceItems).where(eq(serviceItems.id, id));
  }
}

export const storage = new DatabaseStorage();
