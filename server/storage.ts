import {
  type User, type InsertUser,
  type Proposal, type InsertProposal, type UpdateProposal,
  type Client, type InsertClient, type UpdateClient,
  type Invoice, type InsertInvoice, type UpdateInvoice,
  type Payment, type InsertPayment,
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private clientStore: Map<string, Client>;
  private proposalStore: Map<string, Proposal>;
  private invoiceStore: Map<string, Invoice>;
  private paymentStore: Map<string, Payment>;

  constructor() {
    this.users = new Map();
    this.clientStore = new Map();
    this.proposalStore = new Map();
    this.invoiceStore = new Map();
    this.paymentStore = new Map();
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
}

export const storage = new MemStorage();
