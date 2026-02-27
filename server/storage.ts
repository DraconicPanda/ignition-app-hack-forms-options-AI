import {
  type User, type InsertUser,
  type Proposal, type InsertProposal, type UpdateProposal,
  type Client, type InsertClient, type UpdateClient,
  type Invoice, type InsertInvoice, type UpdateInvoice,
  type Payment, type InsertPayment,
  type Form, type InsertForm,
  type FormResponse, type InsertFormResponse,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getClients(): Promise<Client[]>;
  getClient(id: string): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: UpdateClient): Promise<Client | undefined>;
  deleteClient(id: string): Promise<boolean>;

  getProposals(): Promise<Proposal[]>;
  getProposal(id: string): Promise<Proposal | undefined>;
  getProposalByToken(token: string): Promise<Proposal | undefined>;
  createProposal(proposal: InsertProposal): Promise<Proposal>;
  updateProposal(id: string, proposal: UpdateProposal): Promise<Proposal | undefined>;
  deleteProposal(id: string): Promise<boolean>;
  sendProposal(id: string): Promise<Proposal | undefined>;
  acceptProposal(token: string): Promise<Proposal | undefined>;
  declineProposal(token: string): Promise<Proposal | undefined>;

  getInvoices(): Promise<Invoice[]>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, invoice: UpdateInvoice): Promise<Invoice | undefined>;
  deleteInvoice(id: string): Promise<boolean>;
  markInvoicePaid(id: string, paymentId: string): Promise<Invoice | undefined>;

  getPayments(): Promise<Payment[]>;
  getPayment(id: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentsByInvoice(invoiceId: string): Promise<Payment[]>;

  getForms(): Promise<Form[]>;
  getForm(id: string): Promise<Form | undefined>;
  createForm(form: InsertForm): Promise<Form>;
  updateForm(id: string, form: Partial<InsertForm>): Promise<Form | undefined>;
  deleteForm(id: string): Promise<boolean>;
  duplicateForm(id: string): Promise<Form | undefined>;
  getFormResponses(formId: string): Promise<FormResponse[]>;
  getFormResponse(id: string): Promise<FormResponse | undefined>;
  createFormResponse(response: InsertFormResponse): Promise<FormResponse>;
  getResponseCounts(): Promise<Record<string, { completed: number; awaiting: number; lastResponse: string | null }>>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private clientStore: Map<string, Client>;
  private proposalStore: Map<string, Proposal>;
  private invoiceStore: Map<string, Invoice>;
  private paymentStore: Map<string, Payment>;
  private formStore: Map<string, Form>;
  private formResponseStore: Map<string, FormResponse>;

  constructor() {
    this.users = new Map();
    this.clientStore = new Map();
    this.proposalStore = new Map();
    this.invoiceStore = new Map();
    this.paymentStore = new Map();
    this.formStore = new Map();
    this.formResponseStore = new Map();
    this.seedData();
  }

  private seedData() {
    const now = new Date();
    const ago = (days: number) => new Date(now.getTime() - days * 86400000);

    const seedClients: Client[] = [
      { id: "c1", name: "Acme Corp", email: "hello@acme.com", company: "Acme Corp", phone: "(555) 123-4567", status: "client", notes: "Enterprise client, key account.", createdAt: ago(90) },
      { id: "c2", name: "Bright Futures Foundation", email: "ops@brightfutures.org", company: "Bright Futures Foundation", phone: "(555) 234-5678", status: "prospect", notes: "Nonprofit, referred by Sarah.", createdAt: ago(30) },
      { id: "c3", name: "Volta Energy", email: "marketing@voltaenergy.com", company: "Volta Energy", phone: "(555) 345-6789", status: "prospect", notes: "Startup in energy sector.", createdAt: ago(20) },
      { id: "c4", name: "Northstar Retail", email: "growth@northstarretail.com", company: "Northstar Retail", phone: "(555) 456-7890", status: "client", notes: "Retail chain, 12 locations.", createdAt: ago(60) },
      { id: "c5", name: "Luminary Goods", email: "tech@luminarygoods.com", company: "Luminary Goods", phone: "", status: "inactive", notes: "Declined last proposal.", createdAt: ago(120) },
    ];

    for (const c of seedClients) this.clientStore.set(c.id, c);

    const seedProposals: Proposal[] = [
      {
        id: "p1", title: "Website Redesign & Brand Refresh", clientId: "c1",
        clientName: "Acme Corp", clientEmail: "hello@acme.com", status: "accepted",
        lineItems: [
          { id: "li1", description: "UX Research & Strategy", quantity: 1, rate: 3500, amount: 3500 },
          { id: "li2", description: "Visual Design (10 pages)", quantity: 10, rate: 500, amount: 5000 },
          { id: "li3", description: "Frontend Development", quantity: 40, rate: 150, amount: 6000 },
        ],
        notes: "Project kick-off is set for Q1. All deliverables to be reviewed in two stages.",
        total: 14500, createdAt: ago(30), sentAt: ago(25), acceptedAt: ago(20), clientToken: "tok-p1-acme",
      },
      {
        id: "p2", title: "Mobile App MVP – iOS & Android", clientId: "c2",
        clientName: "Bright Futures Foundation", clientEmail: "ops@brightfutures.org", status: "sent",
        lineItems: [
          { id: "li4", description: "Product Discovery & Wireframes", quantity: 1, rate: 4000, amount: 4000 },
          { id: "li5", description: "React Native Development", quantity: 80, rate: 175, amount: 14000 },
          { id: "li6", description: "QA & Testing", quantity: 20, rate: 100, amount: 2000 },
        ],
        notes: "Proposal valid for 30 days. Payment terms: 50% upfront, 50% on delivery.",
        total: 20000, createdAt: ago(10), sentAt: ago(7), acceptedAt: null, clientToken: "tok-p2-bright",
      },
      {
        id: "p3", title: "Brand Identity Package", clientId: "c3",
        clientName: "Volta Energy", clientEmail: "marketing@voltaenergy.com", status: "sent",
        lineItems: [
          { id: "li7", description: "Logo Design (3 concepts)", quantity: 1, rate: 1800, amount: 1800 },
          { id: "li8", description: "Brand Guidelines Document", quantity: 1, rate: 1200, amount: 1200 },
          { id: "li9", description: "Business Card & Stationery", quantity: 1, rate: 600, amount: 600 },
        ],
        notes: "Revisions included: up to 3 rounds per deliverable.",
        total: 3600, createdAt: ago(5), sentAt: ago(3), acceptedAt: null, clientToken: "tok-p3-volta",
      },
      {
        id: "p4", title: "SEO & Content Strategy Q2", clientId: "c4",
        clientName: "Northstar Retail", clientEmail: "growth@northstarretail.com", status: "draft",
        lineItems: [
          { id: "li10", description: "SEO Audit & Keyword Research", quantity: 1, rate: 1500, amount: 1500 },
          { id: "li11", description: "Content Calendar (3 months)", quantity: 1, rate: 900, amount: 900 },
          { id: "li12", description: "Monthly Blog Posts", quantity: 6, rate: 350, amount: 2100 },
        ],
        notes: "", total: 4500, createdAt: ago(2), sentAt: null, acceptedAt: null, clientToken: null,
      },
      {
        id: "p5", title: "E-Commerce Platform Integration", clientId: "c5",
        clientName: "Luminary Goods", clientEmail: "tech@luminarygoods.com", status: "declined",
        lineItems: [
          { id: "li13", description: "Shopify Custom Theme", quantity: 1, rate: 3200, amount: 3200 },
          { id: "li14", description: "Payment Gateway Integration", quantity: 1, rate: 1800, amount: 1800 },
        ],
        notes: "Client requested a different timeline.",
        total: 5000, createdAt: ago(45), sentAt: ago(40), acceptedAt: null, clientToken: "tok-p5-luminary",
      },
    ];

    for (const p of seedProposals) this.proposalStore.set(p.id, p);

    const seedInvoices: Invoice[] = [
      {
        id: "inv1", proposalId: "p1", clientId: "c1", clientName: "Acme Corp",
        clientEmail: "hello@acme.com", amount: 7250, status: "paid",
        dueDate: ago(-5).toISOString().split("T")[0], paidAt: ago(2),
        notes: "First milestone: 50% upfront", createdAt: ago(18),
      },
      {
        id: "inv2", proposalId: "p1", clientId: "c1", clientName: "Acme Corp",
        clientEmail: "hello@acme.com", amount: 7250, status: "unpaid",
        dueDate: ago(-15).toISOString().split("T")[0], paidAt: null,
        notes: "Final milestone: 50% on delivery", createdAt: ago(5),
      },
      {
        id: "inv3", proposalId: null, clientId: "c4", clientName: "Northstar Retail",
        clientEmail: "growth@northstarretail.com", amount: 1200, status: "overdue",
        dueDate: ago(10).toISOString().split("T")[0], paidAt: null,
        notes: "Monthly retainer – January", createdAt: ago(40),
      },
    ];

    for (const inv of seedInvoices) this.invoiceStore.set(inv.id, inv);

    const seedPayments: Payment[] = [
      {
        id: "pay1", invoiceId: "inv1", clientId: "c1", clientName: "Acme Corp",
        amount: 7250, method: "bank_transfer", reference: "ACH-20260208-001",
        paidAt: ago(2), createdAt: ago(2),
      },
    ];

    for (const pay of seedPayments) this.paymentStore.set(pay.id, pay);

    const seedForms: Form[] = [
      {
        id: "form1", name: "New Lead",
        description: "Collect client information with an online form",
        introMessage: "Thank you for contacting us. We are looking forward to getting to know you.",
        completionMessage: "Thank you!\n\nWe have received your information and will get back to you shortly.",
        questions: [
          { id: "q1", question: "What is your legal company name?", type: "short_text", required: true },
          { id: "q2", question: "What stage is your business at?", type: "single_choice", required: true, options: ["Start-up", "Growth", "Established", "Other"] },
          { id: "q3", question: "In what industry do you operate?", type: "short_text", required: true },
          { id: "q4", question: "What accounting software do you use?", type: "short_text", required: true },
          { id: "q5", question: "What are your plans and or goals for the next 12 months?", type: "long_text", required: true },
          { id: "q6", question: "What services do you need?", type: "long_text", required: true },
        ],
        createdAt: ago(14), updatedAt: ago(14),
      },
      {
        id: "form2", name: "Lead Qualification",
        description: "Questions that help to better understand if a client is a good fit",
        introMessage: "Let's get started.\n\nA few quick questions to help us understand your business, services you're looking for, and how we can support you.",
        completionMessage: "Thanks — we're excited to connect.\n\nYour information is on its way to our team. We'll follow up shortly to learn more about your business and next steps.",
        questions: [
          { id: "lq1", question: "What is your annual revenue?", type: "single_choice", required: true, options: ["Under $100K", "$100K - $500K", "$500K - $1M", "Over $1M"] },
          { id: "lq2", question: "How many employees do you have?", type: "single_choice", required: true, options: ["1-5", "6-20", "21-50", "50+"] },
          { id: "lq3", question: "What services are you interested in?", type: "multiple_choice", required: true, options: ["Bookkeeping", "Tax Preparation", "Payroll", "Advisory", "Audit"] },
          { id: "lq4", question: "When do you need to get started?", type: "single_choice", required: true, options: ["Immediately", "Within 1 month", "Within 3 months", "Just exploring"] },
          { id: "lq5", question: "Is there anything else you'd like us to know?", type: "long_text", required: false },
        ],
        createdAt: ago(10), updatedAt: ago(10),
      },
      {
        id: "form4", name: "Tax Service Inquiry Form",
        description: "Gather information from prospective tax clients to build a tailored proposal",
        introMessage: "Welcome!\n\nThank you for your interest in our tax services. Please answer the following questions so we can prepare a tailored proposal for your business.",
        completionMessage: "Thank you for completing the inquiry!\n\nOur team will review your responses and prepare a customized proposal for you shortly.",
        questions: [
          { id: "tx1", question: "What is your full name?", type: "short_text", required: true },
          { id: "tx2", question: "What is your business name?", type: "short_text", required: true },
          { id: "tx3", question: "What is your email address?", type: "short_text", required: true },
          { id: "tx4", question: "What type of business entity are you?", type: "single_choice", required: true, options: ["Sole Proprietorship", "LLC", "S-Corporation", "C-Corporation", "Partnership", "Nonprofit"] },
          { id: "tx5", question: "What is your estimated annual revenue?", type: "single_choice", required: true, options: ["Under $100K", "$100K - $250K", "$250K - $500K", "$500K - $1M", "Over $1M"] },
          { id: "tx6", question: "How many employees do you have?", type: "single_choice", required: true, options: ["Just me", "2-5", "6-20", "21-50", "50+"] },
          { id: "tx7", question: "Which tax services are you interested in?", type: "multiple_choice", required: true, options: ["Tax Return Preparation", "Tax Planning & Projections", "Payroll Tax Services", "Sales & Use Tax", "IRS Audit Protection", "Bookkeeping", "Financial Advisory"] },
          { id: "tx8", question: "Do you currently use accounting software?", type: "single_choice", required: true, options: ["QuickBooks", "Xero", "FreshBooks", "Wave", "None", "Other"] },
          { id: "tx9", question: "What are your biggest pain points with your current tax situation?", type: "long_text", required: true },
          { id: "tx10", question: "When do you need to get started?", type: "single_choice", required: true, options: ["Immediately", "Within 1 month", "Within 3 months", "Next tax season"] },
        ],
        createdAt: ago(3), updatedAt: ago(3),
      },
      {
        id: "form3", name: "Customer Feedback",
        description: "Gather feedback from existing clients about our services",
        introMessage: "We value your feedback!\n\nPlease take a few minutes to share your experience working with us. Your input helps us improve.",
        completionMessage: "Thank you for your feedback!\n\nWe truly appreciate you taking the time to share your thoughts. Your feedback helps us serve you better.",
        questions: [
          { id: "cf1", question: "How satisfied are you with our services overall?", type: "single_choice", required: true, options: ["Very Satisfied", "Satisfied", "Neutral", "Dissatisfied", "Very Dissatisfied"] },
          { id: "cf2", question: "Which services have you used?", type: "multiple_choice", required: true, options: ["Bookkeeping", "Tax Filing", "Payroll", "Financial Advisory", "Business Planning"] },
          { id: "cf3", question: "What do you like most about working with us?", type: "long_text", required: false },
          { id: "cf4", question: "How could we improve our services?", type: "long_text", required: false },
        ],
        createdAt: ago(7), updatedAt: ago(7),
      },
    ];

    for (const f of seedForms) this.formStore.set(f.id, f);

    const seedFormResponses: FormResponse[] = [
      {
        id: "fr1", formId: "form2",
        answers: { lq1: "$100K - $500K", lq2: "6-20", lq3: ["Bookkeeping", "Tax Preparation"], lq4: "Within 1 month", lq5: "Looking forward to working together." },
        completed: true, submittedAt: ago(5),
      },
      {
        id: "fr2", formId: "form3",
        answers: { cf1: "Very Satisfied", cf2: ["Bookkeeping", "Tax Filing"], cf3: "Great communication and timely delivery.", cf4: "More frequent check-ins would be nice." },
        completed: true, submittedAt: ago(3),
      },
      {
        id: "fr3", formId: "form3",
        answers: { cf1: "Satisfied", cf2: ["Financial Advisory"], cf3: "Helpful insights for our business growth." },
        completed: true, submittedAt: ago(1),
      },
      {
        id: "fr4", formId: "form4",
        answers: {
          tx1: "Sarah Mitchell",
          tx2: "Mitchell & Co Consulting",
          tx3: "sarah@mitchellco.com",
          tx4: "S-Corporation",
          tx5: "$250K - $500K",
          tx6: "6-20",
          tx7: ["Tax Return Preparation", "Tax Planning & Projections", "Payroll Tax Services", "Bookkeeping"],
          tx8: "QuickBooks",
          tx9: "We've been handling taxes ourselves but as we grow it's getting too complex. We need help with quarterly estimates, payroll compliance, and year-end planning. We also had some issues with late filings last year.",
          tx10: "Within 1 month",
        },
        completed: true, submittedAt: ago(0.5),
      },
    ];

    for (const fr of seedFormResponses) this.formResponseStore.set(fr.id, fr);
  }

  async getUser(id: string) { return this.users.get(id); }
  async getUserByUsername(username: string) { return Array.from(this.users.values()).find((u) => u.username === username); }
  async createUser(insertUser: InsertUser) { const id = randomUUID(); const user: User = { ...insertUser, id }; this.users.set(id, user); return user; }

  async getClients() { return Array.from(this.clientStore.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); }
  async getClient(id: string) { return this.clientStore.get(id); }
  async createClient(client: InsertClient) {
    const id = randomUUID();
    const c: Client = { ...client, id, company: client.company ?? "", phone: client.phone ?? "", notes: client.notes ?? "", status: client.status ?? "prospect", createdAt: new Date() };
    this.clientStore.set(id, c);
    return c;
  }
  async updateClient(id: string, update: UpdateClient) {
    const existing = this.clientStore.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...update };
    this.clientStore.set(id, updated);
    return updated;
  }
  async deleteClient(id: string) { return this.clientStore.delete(id); }

  async getProposals() { return Array.from(this.proposalStore.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); }
  async getProposal(id: string) { return this.proposalStore.get(id); }
  async getProposalByToken(token: string) { return Array.from(this.proposalStore.values()).find((p) => p.clientToken === token); }
  async createProposal(proposal: InsertProposal) {
    const id = randomUUID();
    const p: Proposal = { ...proposal, id, createdAt: new Date(), sentAt: null, acceptedAt: null, clientToken: null, lineItems: proposal.lineItems ?? [], notes: proposal.notes ?? "", total: proposal.total ?? 0, status: proposal.status ?? "draft", clientId: proposal.clientId ?? null };
    this.proposalStore.set(id, p);
    return p;
  }
  async updateProposal(id: string, update: UpdateProposal) {
    const existing = this.proposalStore.get(id);
    if (!existing) return undefined;
    const updated: Proposal = { ...existing, ...update };
    this.proposalStore.set(id, updated);
    return updated;
  }
  async deleteProposal(id: string) { return this.proposalStore.delete(id); }
  async sendProposal(id: string) {
    const existing = this.proposalStore.get(id);
    if (!existing) return undefined;
    const token = `tok-${id.slice(0, 8)}-${randomUUID().slice(0, 6)}`;
    const updated: Proposal = { ...existing, status: "sent", sentAt: new Date(), clientToken: token };
    this.proposalStore.set(id, updated);
    return updated;
  }
  async acceptProposal(token: string) {
    const proposal = await this.getProposalByToken(token);
    if (!proposal) return undefined;
    const updated: Proposal = { ...proposal, status: "accepted", acceptedAt: new Date() };
    this.proposalStore.set(proposal.id, updated);
    return updated;
  }
  async declineProposal(token: string) {
    const proposal = await this.getProposalByToken(token);
    if (!proposal) return undefined;
    const updated: Proposal = { ...proposal, status: "declined" };
    this.proposalStore.set(proposal.id, updated);
    return updated;
  }

  async getInvoices() { return Array.from(this.invoiceStore.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); }
  async getInvoice(id: string) { return this.invoiceStore.get(id); }
  async createInvoice(invoice: InsertInvoice) {
    const id = randomUUID();
    const inv: Invoice = { ...invoice, id, createdAt: new Date(), paidAt: null, proposalId: invoice.proposalId ?? null, clientId: invoice.clientId ?? null, notes: invoice.notes ?? "", status: invoice.status ?? "unpaid" };
    this.invoiceStore.set(id, inv);
    return inv;
  }
  async updateInvoice(id: string, update: UpdateInvoice) {
    const existing = this.invoiceStore.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...update };
    this.invoiceStore.set(id, updated);
    return updated;
  }
  async deleteInvoice(id: string) { return this.invoiceStore.delete(id); }
  async markInvoicePaid(id: string, paymentId: string) {
    const existing = this.invoiceStore.get(id);
    if (!existing) return undefined;
    const updated: Invoice = { ...existing, status: "paid", paidAt: new Date() };
    this.invoiceStore.set(id, updated);
    return updated;
  }

  async getPayments() { return Array.from(this.paymentStore.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); }
  async getPayment(id: string) { return this.paymentStore.get(id); }
  async createPayment(payment: InsertPayment) {
    const id = randomUUID();
    const p: Payment = { ...payment, id, createdAt: new Date(), clientId: payment.clientId ?? null, reference: payment.reference ?? "", method: payment.method ?? "bank_transfer" };
    this.paymentStore.set(id, p);
    return p;
  }
  async getPaymentsByInvoice(invoiceId: string) { return Array.from(this.paymentStore.values()).filter((p) => p.invoiceId === invoiceId); }

  async getForms() { return Array.from(this.formStore.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); }
  async getForm(id: string) { return this.formStore.get(id); }
  async createForm(form: InsertForm) {
    const id = randomUUID();
    const now = new Date();
    const f: Form = { id, name: form.name, description: form.description, introMessage: form.introMessage ?? "", completionMessage: form.completionMessage ?? "", questions: form.questions ?? [], createdAt: now, updatedAt: now };
    this.formStore.set(id, f);
    return f;
  }
  async updateForm(id: string, form: Partial<InsertForm>) {
    const existing = this.formStore.get(id);
    if (!existing) return undefined;
    const updated: Form = { ...existing, ...form, updatedAt: new Date() };
    this.formStore.set(id, updated);
    return updated;
  }
  async deleteForm(id: string) { return this.formStore.delete(id); }
  async duplicateForm(id: string) {
    const existing = this.formStore.get(id);
    if (!existing) return undefined;
    const newId = randomUUID();
    const now = new Date();
    const duplicated: Form = { ...existing, id: newId, name: `${existing.name} (Copy)`, createdAt: now, updatedAt: now };
    this.formStore.set(newId, duplicated);
    return duplicated;
  }
  async getFormResponses(formId: string) { return Array.from(this.formResponseStore.values()).filter((r) => r.formId === formId).sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()); }
  async getFormResponse(id: string) { return this.formResponseStore.get(id); }
  async createFormResponse(response: InsertFormResponse) {
    const id = randomUUID();
    const fr: FormResponse = { id, formId: response.formId, answers: response.answers, completed: response.completed, submittedAt: new Date() };
    this.formResponseStore.set(id, fr);
    return fr;
  }
  async getResponseCounts() {
    const counts: Record<string, { completed: number; awaiting: number; lastResponse: string | null }> = {};
    for (const form of Array.from(this.formStore.values())) {
      counts[form.id] = { completed: 0, awaiting: 0, lastResponse: null };
    }
    for (const r of Array.from(this.formResponseStore.values())) {
      if (!counts[r.formId]) counts[r.formId] = { completed: 0, awaiting: 0, lastResponse: null };
      if (r.completed) counts[r.formId].completed++;
      else counts[r.formId].awaiting++;
      const ts = new Date(r.submittedAt).toISOString();
      if (!counts[r.formId].lastResponse || ts > counts[r.formId].lastResponse!) counts[r.formId].lastResponse = ts;
    }
    return counts;
  }
}

export const storage = new MemStorage();
