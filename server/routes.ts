import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProposalSchema, updateProposalSchema, insertClientSchema, updateClientSchema, insertInvoiceSchema, updateInvoiceSchema, insertPaymentSchema } from "@shared/schema";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ── Clients ──
  app.get("/api/clients", async (_req, res) => {
    try { res.json(await storage.getClients()); }
    catch { res.status(500).json({ message: "Failed to fetch clients" }); }
  });

  app.get("/api/clients/:id", async (req, res) => {
    try {
      const c = await storage.getClient(req.params.id);
      if (!c) return res.status(404).json({ message: "Client not found" });
      res.json(c);
    } catch { res.status(500).json({ message: "Failed to fetch client" }); }
  });

  app.post("/api/clients", async (req, res) => {
    try {
      const data = insertClientSchema.parse(req.body);
      res.status(201).json(await storage.createClient(data));
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors });
      res.status(500).json({ message: "Failed to create client" });
    }
  });

  app.patch("/api/clients/:id", async (req, res) => {
    try {
      const data = updateClientSchema.parse(req.body);
      const c = await storage.updateClient(req.params.id, data);
      if (!c) return res.status(404).json({ message: "Client not found" });
      res.json(c);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors });
      res.status(500).json({ message: "Failed to update client" });
    }
  });

  app.delete("/api/clients/:id", async (req, res) => {
    try {
      const ok = await storage.deleteClient(req.params.id);
      if (!ok) return res.status(404).json({ message: "Client not found" });
      res.json({ message: "Deleted" });
    } catch { res.status(500).json({ message: "Failed to delete client" }); }
  });

  // ── Proposals ──
  app.get("/api/proposals", async (_req, res) => {
    try { res.json(await storage.getProposals()); }
    catch { res.status(500).json({ message: "Failed to fetch proposals" }); }
  });

  app.get("/api/proposals/:id", async (req, res) => {
    try {
      const p = await storage.getProposal(req.params.id);
      if (!p) return res.status(404).json({ message: "Proposal not found" });
      res.json(p);
    } catch { res.status(500).json({ message: "Failed to fetch proposal" }); }
  });

  app.post("/api/proposals", async (req, res) => {
    try {
      const data = insertProposalSchema.parse(req.body);
      res.status(201).json(await storage.createProposal(data));
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors });
      res.status(500).json({ message: "Failed to create proposal" });
    }
  });

  app.patch("/api/proposals/:id", async (req, res) => {
    try {
      const data = updateProposalSchema.parse(req.body);
      const p = await storage.updateProposal(req.params.id, data);
      if (!p) return res.status(404).json({ message: "Proposal not found" });
      res.json(p);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors });
      res.status(500).json({ message: "Failed to update proposal" });
    }
  });

  app.delete("/api/proposals/:id", async (req, res) => {
    try {
      const ok = await storage.deleteProposal(req.params.id);
      if (!ok) return res.status(404).json({ message: "Proposal not found" });
      res.json({ message: "Deleted" });
    } catch { res.status(500).json({ message: "Failed to delete proposal" }); }
  });

  app.post("/api/proposals/:id/send", async (req, res) => {
    try {
      const p = await storage.sendProposal(req.params.id);
      if (!p) return res.status(404).json({ message: "Proposal not found" });
      const today = new Date();
      const dueDate = new Date(today.getTime() + 30 * 86400000).toISOString().split("T")[0];
      await storage.createInvoice({
        proposalId: p.id,
        clientId: p.clientId ?? null,
        clientName: p.clientName,
        clientEmail: p.clientEmail,
        amount: p.total,
        status: "unpaid",
        dueDate,
        notes: `Invoice for: ${p.title}`,
      });
      res.json(p);
    } catch { res.status(500).json({ message: "Failed to send proposal" }); }
  });

  // ── Client-facing ──
  app.get("/api/client/:token", async (req, res) => {
    try {
      const p = await storage.getProposalByToken(req.params.token);
      if (!p) return res.status(404).json({ message: "Proposal not found" });
      res.json(p);
    } catch { res.status(500).json({ message: "Failed to fetch proposal" }); }
  });

  app.post("/api/client/:token/accept", async (req, res) => {
    try {
      const p = await storage.acceptProposal(req.params.token);
      if (!p) return res.status(404).json({ message: "Proposal not found" });
      res.json(p);
    } catch { res.status(500).json({ message: "Failed to accept proposal" }); }
  });

  app.post("/api/client/:token/decline", async (req, res) => {
    try {
      const p = await storage.declineProposal(req.params.token);
      if (!p) return res.status(404).json({ message: "Proposal not found" });
      res.json(p);
    } catch { res.status(500).json({ message: "Failed to decline proposal" }); }
  });

  // ── Invoices ──
  app.get("/api/invoices", async (_req, res) => {
    try { res.json(await storage.getInvoices()); }
    catch { res.status(500).json({ message: "Failed to fetch invoices" }); }
  });

  app.get("/api/invoices/:id", async (req, res) => {
    try {
      const inv = await storage.getInvoice(req.params.id);
      if (!inv) return res.status(404).json({ message: "Invoice not found" });
      res.json(inv);
    } catch { res.status(500).json({ message: "Failed to fetch invoice" }); }
  });

  app.post("/api/invoices", async (req, res) => {
    try {
      const data = insertInvoiceSchema.parse(req.body);
      res.status(201).json(await storage.createInvoice(data));
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors });
      res.status(500).json({ message: "Failed to create invoice" });
    }
  });

  app.patch("/api/invoices/:id", async (req, res) => {
    try {
      const data = updateInvoiceSchema.parse(req.body);
      const inv = await storage.updateInvoice(req.params.id, data);
      if (!inv) return res.status(404).json({ message: "Invoice not found" });
      res.json(inv);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors });
      res.status(500).json({ message: "Failed to update invoice" });
    }
  });

  app.delete("/api/invoices/:id", async (req, res) => {
    try {
      const ok = await storage.deleteInvoice(req.params.id);
      if (!ok) return res.status(404).json({ message: "Invoice not found" });
      res.json({ message: "Deleted" });
    } catch { res.status(500).json({ message: "Failed to delete invoice" }); }
  });

  // ── Payments ──
  app.get("/api/payments", async (_req, res) => {
    try { res.json(await storage.getPayments()); }
    catch { res.status(500).json({ message: "Failed to fetch payments" }); }
  });

  app.post("/api/payments", async (req, res) => {
    try {
      const data = insertPaymentSchema.parse(req.body);
      const invoice = await storage.getInvoice(data.invoiceId);
      if (!invoice) return res.status(404).json({ message: "Invoice not found" });
      const payment = await storage.createPayment(data);
      const updated = await storage.markInvoicePaid(data.invoiceId, payment.id);
      if (!updated) return res.status(500).json({ message: "Failed to mark invoice as paid" });
      res.status(201).json(payment);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors });
      res.status(500).json({ message: "Failed to record payment" });
    }
  });

  // ── Dashboard ──
  app.get("/api/dashboard/metrics", async (_req, res) => {
    try {
      const proposals = await storage.getProposals();
      const invoices = await storage.getInvoices();
      const payments = await storage.getPayments();
      const clients = await storage.getClients();

      const totalProposals = proposals.length;
      const sent = proposals.filter((p) => p.status === "sent").length;
      const accepted = proposals.filter((p) => p.status === "accepted").length;
      const declined = proposals.filter((p) => p.status === "declined").length;
      const draft = proposals.filter((p) => p.status === "draft").length;
      const revenue = proposals.filter((p) => p.status === "accepted").reduce((sum, p) => sum + (p.total ?? 0), 0);
      const pending = proposals.filter((p) => p.status === "sent").reduce((sum, p) => sum + (p.total ?? 0), 0);
      const acceptanceRate = sent + accepted + declined > 0 ? Math.round((accepted / (sent + accepted + declined)) * 100) : 0;

      const totalInvoices = invoices.length;
      const unpaidInvoices = invoices.filter((i) => i.status === "unpaid" || i.status === "overdue").length;
      const overdueInvoices = invoices.filter((i) => i.status === "overdue").length;
      const outstandingAmount = invoices.filter((i) => i.status === "unpaid" || i.status === "overdue").reduce((sum, i) => sum + i.amount, 0);
      const collectedAmount = payments.reduce((sum, p) => sum + p.amount, 0);
      const totalClients = clients.length;
      const activeClients = clients.filter((c) => c.status === "client").length;

      const mrr = Math.round(revenue / 12);

      res.json({
        total: totalProposals, sent, accepted, declined, draft, revenue, pending, acceptanceRate,
        totalInvoices, unpaidInvoices, overdueInvoices, outstandingAmount, collectedAmount,
        totalClients, activeClients, mrr,
      });
    } catch { res.status(500).json({ message: "Failed to load metrics" }); }
  });

  // ── Gemini AI ──
  const geminiRateLimit = new Map<string, number[]>();
  const RATE_LIMIT_WINDOW = 60_000;
  const RATE_LIMIT_MAX = 10;

  function checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const timestamps = (geminiRateLimit.get(ip) || []).filter(t => now - t < RATE_LIMIT_WINDOW);
    if (timestamps.length >= RATE_LIMIT_MAX) return false;
    timestamps.push(now);
    geminiRateLimit.set(ip, timestamps);
    return true;
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
    httpOptions: {
      apiVersion: "",
      baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
    },
  });

  const AVAILABLE_MODELS = [
    "gemini-2.5-flash",
    "gemini-2.5-pro",
    "gemini-3-flash-preview",
    "gemini-3-pro-preview",
    "gemini-3.1-pro-preview",
  ];

  app.get("/api/gemini/models", (_req, res) => {
    res.json(AVAILABLE_MODELS);
  });

  app.post("/api/gemini/generate", async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    if (!checkRateLimit(ip)) {
      return res.status(429).json({ message: "Too many requests. Please wait a moment and try again." });
    }
    try {
      const schema = z.object({
        prompt: z.string().min(1, "Prompt is required"),
        model: z.string().optional().default("gemini-2.5-flash"),
      });
      const { prompt, model } = schema.parse(req.body);

      if (!AVAILABLE_MODELS.includes(model)) {
        return res.status(400).json({ message: `Invalid model. Available: ${AVAILABLE_MODELS.join(", ")}` });
      }

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { maxOutputTokens: 8192 },
      });

      res.json({ text: response.text || "", model });
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors });
      console.error("Gemini error:", e);
      res.status(500).json({ message: "Failed to generate content" });
    }
  });

  return httpServer;
}
