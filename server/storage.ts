import { type User, type InsertUser, type Proposal, type InsertProposal, type UpdateProposal } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getProposals(): Promise<Proposal[]>;
  getProposal(id: string): Promise<Proposal | undefined>;
  getProposalByToken(token: string): Promise<Proposal | undefined>;
  createProposal(proposal: InsertProposal): Promise<Proposal>;
  updateProposal(id: string, proposal: UpdateProposal): Promise<Proposal | undefined>;
  deleteProposal(id: string): Promise<boolean>;
  sendProposal(id: string): Promise<Proposal | undefined>;
  acceptProposal(token: string): Promise<Proposal | undefined>;
  declineProposal(token: string): Promise<Proposal | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private proposalStore: Map<string, Proposal>;

  constructor() {
    this.users = new Map();
    this.proposalStore = new Map();
    this.seedData();
  }

  private seedData() {
    const now = new Date();
    const ago = (days: number) => new Date(now.getTime() - days * 86400000);

    const seed: Proposal[] = [
      {
        id: "p1",
        title: "Website Redesign & Brand Refresh",
        clientName: "Acme Corp",
        clientEmail: "hello@acme.com",
        status: "accepted",
        lineItems: [
          { id: "li1", description: "UX Research & Strategy", quantity: 1, rate: 3500, amount: 3500 },
          { id: "li2", description: "Visual Design (10 pages)", quantity: 10, rate: 500, amount: 5000 },
          { id: "li3", description: "Frontend Development", quantity: 40, rate: 150, amount: 6000 },
        ],
        notes: "Project kick-off is set for Q1. All deliverables to be reviewed in two stages.",
        total: 14500,
        createdAt: ago(30),
        sentAt: ago(25),
        acceptedAt: ago(20),
        clientToken: "tok-p1-acme",
      },
      {
        id: "p2",
        title: "Mobile App MVP – iOS & Android",
        clientName: "Bright Futures Foundation",
        clientEmail: "ops@brightfutures.org",
        status: "sent",
        lineItems: [
          { id: "li4", description: "Product Discovery & Wireframes", quantity: 1, rate: 4000, amount: 4000 },
          { id: "li5", description: "React Native Development", quantity: 80, rate: 175, amount: 14000 },
          { id: "li6", description: "QA & Testing", quantity: 20, rate: 100, amount: 2000 },
        ],
        notes: "Proposal valid for 30 days. Payment terms: 50% upfront, 50% on delivery.",
        total: 20000,
        createdAt: ago(10),
        sentAt: ago(7),
        acceptedAt: null,
        clientToken: "tok-p2-bright",
      },
      {
        id: "p3",
        title: "Brand Identity Package",
        clientName: "Volta Energy",
        clientEmail: "marketing@voltaenergy.com",
        status: "sent",
        lineItems: [
          { id: "li7", description: "Logo Design (3 concepts)", quantity: 1, rate: 1800, amount: 1800 },
          { id: "li8", description: "Brand Guidelines Document", quantity: 1, rate: 1200, amount: 1200 },
          { id: "li9", description: "Business Card & Stationery", quantity: 1, rate: 600, amount: 600 },
        ],
        notes: "Revisions included: up to 3 rounds per deliverable.",
        total: 3600,
        createdAt: ago(5),
        sentAt: ago(3),
        acceptedAt: null,
        clientToken: "tok-p3-volta",
      },
      {
        id: "p4",
        title: "SEO & Content Strategy Q2",
        clientName: "Northstar Retail",
        clientEmail: "growth@northstarretail.com",
        status: "draft",
        lineItems: [
          { id: "li10", description: "SEO Audit & Keyword Research", quantity: 1, rate: 1500, amount: 1500 },
          { id: "li11", description: "Content Calendar (3 months)", quantity: 1, rate: 900, amount: 900 },
          { id: "li12", description: "Monthly Blog Posts", quantity: 6, rate: 350, amount: 2100 },
        ],
        notes: "",
        total: 4500,
        createdAt: ago(2),
        sentAt: null,
        acceptedAt: null,
        clientToken: null,
      },
      {
        id: "p5",
        title: "E-Commerce Platform Integration",
        clientName: "Luminary Goods",
        clientEmail: "tech@luminarygoods.com",
        status: "declined",
        lineItems: [
          { id: "li13", description: "Shopify Custom Theme", quantity: 1, rate: 3200, amount: 3200 },
          { id: "li14", description: "Payment Gateway Integration", quantity: 1, rate: 1800, amount: 1800 },
        ],
        notes: "Client requested a different timeline.",
        total: 5000,
        createdAt: ago(45),
        sentAt: ago(40),
        acceptedAt: null,
        clientToken: "tok-p5-luminary",
      },
    ];

    for (const p of seed) {
      this.proposalStore.set(p.id, p);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((u) => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProposals(): Promise<Proposal[]> {
    return Array.from(this.proposalStore.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getProposal(id: string): Promise<Proposal | undefined> {
    return this.proposalStore.get(id);
  }

  async getProposalByToken(token: string): Promise<Proposal | undefined> {
    return Array.from(this.proposalStore.values()).find((p) => p.clientToken === token);
  }

  async createProposal(proposal: InsertProposal): Promise<Proposal> {
    const id = randomUUID();
    const now = new Date();
    const newProposal: Proposal = {
      ...proposal,
      id,
      createdAt: now,
      sentAt: null,
      acceptedAt: null,
      clientToken: null,
      lineItems: proposal.lineItems ?? [],
      notes: proposal.notes ?? "",
      total: proposal.total ?? 0,
      status: proposal.status ?? "draft",
    };
    this.proposalStore.set(id, newProposal);
    return newProposal;
  }

  async updateProposal(id: string, update: UpdateProposal): Promise<Proposal | undefined> {
    const existing = this.proposalStore.get(id);
    if (!existing) return undefined;
    const updated: Proposal = { ...existing, ...update };
    this.proposalStore.set(id, updated);
    return updated;
  }

  async deleteProposal(id: string): Promise<boolean> {
    return this.proposalStore.delete(id);
  }

  async sendProposal(id: string): Promise<Proposal | undefined> {
    const existing = this.proposalStore.get(id);
    if (!existing) return undefined;
    const token = `tok-${id.slice(0, 8)}-${randomUUID().slice(0, 6)}`;
    const updated: Proposal = {
      ...existing,
      status: "sent",
      sentAt: new Date(),
      clientToken: token,
    };
    this.proposalStore.set(id, updated);
    return updated;
  }

  async acceptProposal(token: string): Promise<Proposal | undefined> {
    const proposal = await this.getProposalByToken(token);
    if (!proposal) return undefined;
    const updated: Proposal = {
      ...proposal,
      status: "accepted",
      acceptedAt: new Date(),
    };
    this.proposalStore.set(proposal.id, updated);
    return updated;
  }

  async declineProposal(token: string): Promise<Proposal | undefined> {
    const proposal = await this.getProposalByToken(token);
    if (!proposal) return undefined;
    const updated: Proposal = { ...proposal, status: "declined" };
    this.proposalStore.set(proposal.id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
