import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProposalSchema, updateProposalSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/proposals", async (_req, res) => {
    try {
      const proposals = await storage.getProposals();
      res.json(proposals);
    } catch (e) {
      res.status(500).json({ message: "Failed to fetch proposals" });
    }
  });

  app.get("/api/proposals/:id", async (req, res) => {
    try {
      const proposal = await storage.getProposal(req.params.id);
      if (!proposal) return res.status(404).json({ message: "Proposal not found" });
      res.json(proposal);
    } catch (e) {
      res.status(500).json({ message: "Failed to fetch proposal" });
    }
  });

  app.post("/api/proposals", async (req, res) => {
    try {
      const data = insertProposalSchema.parse(req.body);
      const proposal = await storage.createProposal(data);
      res.status(201).json(proposal);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors });
      res.status(500).json({ message: "Failed to create proposal" });
    }
  });

  app.patch("/api/proposals/:id", async (req, res) => {
    try {
      const data = updateProposalSchema.parse(req.body);
      const proposal = await storage.updateProposal(req.params.id, data);
      if (!proposal) return res.status(404).json({ message: "Proposal not found" });
      res.json(proposal);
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
    } catch (e) {
      res.status(500).json({ message: "Failed to delete proposal" });
    }
  });

  app.post("/api/proposals/:id/send", async (req, res) => {
    try {
      const proposal = await storage.sendProposal(req.params.id);
      if (!proposal) return res.status(404).json({ message: "Proposal not found" });
      res.json(proposal);
    } catch (e) {
      res.status(500).json({ message: "Failed to send proposal" });
    }
  });

  app.get("/api/client/:token", async (req, res) => {
    try {
      const proposal = await storage.getProposalByToken(req.params.token);
      if (!proposal) return res.status(404).json({ message: "Proposal not found" });
      res.json(proposal);
    } catch (e) {
      res.status(500).json({ message: "Failed to fetch proposal" });
    }
  });

  app.post("/api/client/:token/accept", async (req, res) => {
    try {
      const proposal = await storage.acceptProposal(req.params.token);
      if (!proposal) return res.status(404).json({ message: "Proposal not found" });
      res.json(proposal);
    } catch (e) {
      res.status(500).json({ message: "Failed to accept proposal" });
    }
  });

  app.post("/api/client/:token/decline", async (req, res) => {
    try {
      const proposal = await storage.declineProposal(req.params.token);
      if (!proposal) return res.status(404).json({ message: "Proposal not found" });
      res.json(proposal);
    } catch (e) {
      res.status(500).json({ message: "Failed to decline proposal" });
    }
  });

  app.get("/api/dashboard/metrics", async (_req, res) => {
    try {
      const proposals = await storage.getProposals();
      const total = proposals.length;
      const sent = proposals.filter((p) => p.status === "sent").length;
      const accepted = proposals.filter((p) => p.status === "accepted").length;
      const declined = proposals.filter((p) => p.status === "declined").length;
      const draft = proposals.filter((p) => p.status === "draft").length;
      const revenue = proposals
        .filter((p) => p.status === "accepted")
        .reduce((sum, p) => sum + (p.total ?? 0), 0);
      const pending = proposals
        .filter((p) => p.status === "sent")
        .reduce((sum, p) => sum + (p.total ?? 0), 0);
      const acceptanceRate = sent + accepted + declined > 0
        ? Math.round((accepted / (sent + accepted + declined)) * 100)
        : 0;
      res.json({ total, sent, accepted, declined, draft, revenue, pending, acceptanceRate });
    } catch (e) {
      res.status(500).json({ message: "Failed to load metrics" });
    }
  });

  return httpServer;
}
