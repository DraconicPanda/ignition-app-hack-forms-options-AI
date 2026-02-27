import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFormSchema, insertFormResponseSchema, insertProposalSchema, insertServiceItemSchema, proposals, serviceItems } from "@shared/schema";
import { GoogleGenAI } from "@google/genai";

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

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/forms", async (_req, res) => {
    const forms = await storage.getForms();
    res.json(forms);
  });

  app.get("/api/forms/response-counts", async (_req, res) => {
    const counts = await storage.getResponseCounts();
    res.json(counts);
  });

  app.get("/api/forms/:id", async (req, res) => {
    const form = await storage.getForm(req.params.id);
    if (!form) return res.status(404).json({ message: "Form not found" });
    res.json(form);
  });

  app.post("/api/forms", async (req, res) => {
    try {
      const data = insertFormSchema.parse(req.body);
      const form = await storage.createForm(data);
      res.status(201).json(form);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/forms/:id", async (req, res) => {
    try {
      const data = insertFormSchema.partial().parse(req.body);
      const form = await storage.updateForm(req.params.id, data);
      if (!form) return res.status(404).json({ message: "Form not found" });
      res.json(form);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/forms/:id", async (req, res) => {
    await storage.deleteForm(req.params.id);
    res.status(204).end();
  });

  app.post("/api/forms/:id/duplicate", async (req, res) => {
    const form = await storage.duplicateForm(req.params.id);
    if (!form) return res.status(404).json({ message: "Form not found" });
    res.status(201).json(form);
  });

  app.get("/api/forms/:id/responses", async (req, res) => {
    const responses = await storage.getFormResponses(req.params.id);
    res.json(responses);
  });

  app.get("/api/public/forms/:id", async (req, res) => {
    const form = await storage.getForm(req.params.id);
    if (!form) return res.status(404).json({ message: "Form not found" });
    res.json(form);
  });

  app.post("/api/public/forms/:id/respond", async (req, res) => {
    try {
      const form = await storage.getForm(req.params.id);
      if (!form) return res.status(404).json({ message: "Form not found" });

      const data = insertFormResponseSchema.parse({
        formId: req.params.id,
        answers: req.body.answers || {},
        completed: req.body.completed ?? false,
      });
      const response = await storage.createFormResponse(data);
      res.status(201).json(response);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/gemini/models", async (_req, res) => {
    res.json(AVAILABLE_MODELS);
  });

  app.post("/api/gemini/generate-form", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
        return res.status(400).json({ message: "prompt is required" });
      }

      const systemPrompt = `You are a form builder assistant. Given a user's description of a form they need, generate a complete form specification as JSON.

The JSON must have this exact structure:
{
  "name": "Form name",
  "description": "Brief description of the form",
  "introMessage": "A welcoming intro message shown before the form questions",
  "completionMessage": "A thank you message shown after submission",
  "questions": [
    {
      "id": "q1",
      "question": "The question text",
      "type": "short_text | long_text | single_choice | multiple_choice",
      "required": true,
      "options": ["Option 1", "Option 2"]
    }
  ]
}

Rules for choosing question types:
- "short_text": For names, emails, phone numbers, single-word or short phrase answers
- "long_text": For detailed responses, descriptions, feedback, goals, plans, open-ended questions
- "single_choice": When the user should pick exactly ONE option from a list (yes/no, rating scales, categories, stages)
- "multiple_choice": When the user can pick MULTIPLE options from a list (services needed, features wanted, interests)

For single_choice and multiple_choice, always include an "options" array with sensible choices.
For short_text and long_text, do not include the "options" field.

Generate unique IDs for each question (q1, q2, q3, etc.).
Make the form professional and thorough but not overwhelming (5-8 questions typically).
Return ONLY valid JSON, no markdown, no explanation.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          { role: "user", parts: [{ text: systemPrompt + "\n\nUser request: " + prompt }] }
        ],
      });

      let text = response.text || "";
      text = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return res.status(400).json({ message: "AI returned an invalid response. Please try again." });
      }

      let formData;
      try {
        formData = JSON.parse(jsonMatch[0]);
      } catch {
        return res.status(400).json({ message: "AI returned invalid JSON. Please try rephrasing your request." });
      }

      const validTypes = ["short_text", "long_text", "single_choice", "multiple_choice"];
      const questions = (Array.isArray(formData.questions) ? formData.questions : []).map((q: any, i: number) => {
        const type = validTypes.includes(q.type) ? q.type : "short_text";
        const base: any = {
          id: q.id || `q${i + 1}`,
          question: typeof q.question === "string" ? q.question : `Question ${i + 1}`,
          type,
          required: typeof q.required === "boolean" ? q.required : true,
        };
        if (type === "single_choice" || type === "multiple_choice") {
          base.options = Array.isArray(q.options) && q.options.length > 0
            ? q.options.map((o: any) => String(o))
            : ["Option 1", "Option 2"];
        }
        return base;
      });

      res.json({
        name: typeof formData.name === "string" ? formData.name : "Untitled Form",
        description: typeof formData.description === "string" ? formData.description : "",
        introMessage: typeof formData.introMessage === "string" ? formData.introMessage : "",
        completionMessage: typeof formData.completionMessage === "string" ? formData.completionMessage : "Thank you for your submission!",
        questions,
      });
    } catch (error: any) {
      console.error("Gemini form generation error:", error);
      res.status(500).json({ message: error.message || "Failed to generate form" });
    }
  });

  app.post("/api/gemini/generate", async (req, res) => {
    try {
      const { prompt, model } = req.body;
      if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
        return res.status(400).json({ message: "prompt is required" });
      }
      const selectedModel = AVAILABLE_MODELS.includes(model) ? model : "gemini-2.5-flash";

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: prompt,
      });

      const text = response.text || "";
      res.json({ text, model: selectedModel });
    } catch (error: any) {
      console.error("Gemini error:", error);
      res.status(500).json({ message: error.message || "Failed to generate content" });
    }
  });

  app.get("/api/proposals", async (_req, res) => {
    const allProposals = await storage.getProposals();
    res.json(allProposals);
  });

  app.get("/api/proposals/:id", async (req, res) => {
    const proposal = await storage.getProposal(req.params.id);
    if (!proposal) return res.status(404).json({ message: "Proposal not found" });
    res.json(proposal);
  });

  app.post("/api/proposals", async (req, res) => {
    try {
      const data = insertProposalSchema.parse(req.body);
      const proposal = await storage.createProposal(data);
      res.status(201).json(proposal);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/proposals/:id", async (req, res) => {
    try {
      const data = insertProposalSchema.partial().parse(req.body);
      const proposal = await storage.updateProposal(req.params.id, data);
      if (!proposal) return res.status(404).json({ message: "Proposal not found" });
      res.json(proposal);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/proposals/:id", async (req, res) => {
    await storage.deleteProposal(req.params.id);
    res.status(204).end();
  });

  app.get("/api/services", async (_req, res) => {
    const items = await storage.getServiceItems();
    res.json(items);
  });

  app.get("/api/services/:id", async (req, res) => {
    const item = await storage.getServiceItem(req.params.id);
    if (!item) return res.status(404).json({ message: "Service not found" });
    res.json(item);
  });

  app.post("/api/services", async (req, res) => {
    try {
      const data = insertServiceItemSchema.parse(req.body);
      const item = await storage.createServiceItem(data);
      res.status(201).json(item);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/services/:id", async (req, res) => {
    try {
      const data = insertServiceItemSchema.partial().parse(req.body);
      const item = await storage.updateServiceItem(req.params.id, data);
      if (!item) return res.status(404).json({ message: "Service not found" });
      res.json(item);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/services/:id", async (req, res) => {
    await storage.deleteServiceItem(req.params.id);
    res.status(204).end();
  });

  await seedProposals();
  await seedServices();

  return httpServer;
}

async function seedProposals() {
  const existing = await storage.getProposals();
  if (existing.length > 0) return;

  const sampleProposals = [
    {
      name: "Annual Tax Preparation",
      client: "Acme Corporation",
      status: "accepted",
      startDate: "2025-01-15",
      endDate: "2025-12-31",
      value: 1250000,
      contractLength: 12,
      services: [
        { id: "s1", name: "Tax Return Preparation", type: "recurring" as const, billingType: "on_acceptance" as const, price: 75000, quantity: 1, billingMode: "automatic" as const, optional: false },
        { id: "s2", name: "Quarterly Tax Review", type: "recurring" as const, billingType: "on_acceptance" as const, price: 25000, quantity: 4, billingMode: "automatic" as const, optional: false },
      ],
      paymentMethods: ["credit_debit", "ach"],
    },
    {
      name: "Bookkeeping Services",
      client: "Smith & Associates",
      status: "draft",
      value: 360000,
      contractLength: 12,
      services: [
        { id: "s1", name: "Monthly Bookkeeping", type: "recurring" as const, billingType: "on_acceptance" as const, price: 30000, quantity: 12, billingMode: "automatic" as const, optional: false },
      ],
    },
    {
      name: "Financial Audit 2025",
      client: "Global Industries Ltd",
      status: "awaiting_acceptance",
      startDate: "2025-03-01",
      endDate: "2025-06-30",
      value: 850000,
      contractLength: 6,
      services: [
        { id: "s1", name: "Financial Statement Audit", type: "one_off" as const, billingType: "on_completion" as const, price: 650000, quantity: 1, billingMode: "manual" as const, optional: false },
        { id: "s2", name: "Internal Controls Review", type: "one_off" as const, billingType: "on_completion" as const, price: 200000, quantity: 1, billingMode: "manual" as const, optional: true },
      ],
    },
    {
      name: "Payroll Setup & Management",
      client: "TechStart Inc",
      status: "accepted",
      startDate: "2025-02-01",
      endDate: "2026-01-31",
      value: 480000,
      contractLength: 12,
      services: [
        { id: "s1", name: "Payroll Setup", type: "deposit" as const, billingType: "on_acceptance" as const, price: 50000, quantity: 1, billingMode: "automatic" as const, optional: false },
        { id: "s2", name: "Monthly Payroll Processing", type: "recurring" as const, billingType: "on_acceptance" as const, price: 35000, quantity: 12, billingMode: "automatic" as const, optional: false },
      ],
    },
    {
      name: "Business Advisory Package",
      client: "Riverside Consulting",
      status: "lost",
      value: 720000,
      contractLength: 12,
      services: [
        { id: "s1", name: "Strategic Business Advisory", type: "recurring" as const, billingType: "on_acceptance" as const, price: 60000, quantity: 12, billingMode: "manual" as const, optional: false },
      ],
    },
    {
      name: "Estate Planning Services",
      client: "The Morrison Family Trust",
      status: "completed",
      startDate: "2024-06-01",
      endDate: "2024-12-31",
      value: 950000,
      contractLength: 6,
      services: [
        { id: "s1", name: "Estate Tax Planning", type: "one_off" as const, billingType: "on_completion" as const, price: 500000, quantity: 1, billingMode: "manual" as const, optional: false },
        { id: "s2", name: "Trust Administration", type: "one_off" as const, billingType: "on_completion" as const, price: 450000, quantity: 1, billingMode: "manual" as const, optional: false },
      ],
    },
    {
      name: "Startup CFO Services",
      client: "NovaBio Health",
      status: "draft",
      value: 1800000,
      contractLength: 24,
      services: [
        { id: "s1", name: "Fractional CFO", type: "recurring" as const, billingType: "on_acceptance" as const, price: 75000, quantity: 24, billingMode: "automatic" as const, optional: false },
      ],
    },
    {
      name: "Sales Tax Compliance",
      client: "QuickShip Logistics",
      status: "awaiting_acceptance",
      startDate: "2025-04-01",
      endDate: "2026-03-31",
      value: 240000,
      contractLength: 12,
      services: [
        { id: "s1", name: "Multi-state Sales Tax Filing", type: "recurring" as const, billingType: "on_acceptance" as const, price: 20000, quantity: 12, billingMode: "automatic" as const, optional: false },
      ],
      paymentMethods: ["ach"],
    },
  ];

  for (const proposal of sampleProposals) {
    await storage.createProposal(proposal);
  }
}

async function seedServices() {
  const existing = await storage.getServiceItems();
  if (existing.length > 0) return;

  const { servicesSeedData } = await import("./services-seed");
  for (const service of servicesSeedData) {
    await storage.createServiceItem(service);
  }
}
