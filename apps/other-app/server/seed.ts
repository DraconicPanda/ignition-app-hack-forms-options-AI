import { db } from "./db";
import { forms, formResponses } from "@shared/schema";
import { log } from "./index";

export async function seedDatabase() {
  const existingForms = await db.select().from(forms);
  if (existingForms.length > 0) return;

  log("Seeding database with sample forms...");

  const [newLeadForm] = await db.insert(forms).values({
    name: "New Lead",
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
  }).returning();

  const [leadQualForm] = await db.insert(forms).values({
    name: "Lead Qualification",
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
  }).returning();

  const [customerFeedbackForm] = await db.insert(forms).values({
    name: "Customer Feedback",
    description: "Gather feedback from existing clients about our services",
    introMessage: "We value your feedback!\n\nPlease take a few minutes to share your experience working with us. Your input helps us improve.",
    completionMessage: "Thank you for your feedback!\n\nWe truly appreciate you taking the time to share your thoughts. Your feedback helps us serve you better.",
    questions: [
      { id: "cf1", question: "How satisfied are you with our services overall?", type: "single_choice", required: true, options: ["Very Satisfied", "Satisfied", "Neutral", "Dissatisfied", "Very Dissatisfied"] },
      { id: "cf2", question: "Which services have you used?", type: "multiple_choice", required: true, options: ["Bookkeeping", "Tax Filing", "Payroll", "Financial Advisory", "Business Planning"] },
      { id: "cf3", question: "What do you like most about working with us?", type: "long_text", required: false },
      { id: "cf4", question: "How could we improve our services?", type: "long_text", required: false },
    ],
  }).returning();

  await db.insert(formResponses).values([
    {
      formId: leadQualForm.id,
      answers: { lq1: "$100K - $500K", lq2: "6-20", lq3: ["Bookkeeping", "Tax Preparation"], lq4: "Within 1 month", lq5: "Looking forward to working together." },
      completed: true,
    },
    {
      formId: customerFeedbackForm.id,
      answers: { cf1: "Very Satisfied", cf2: ["Bookkeeping", "Tax Filing"], cf3: "Great communication and timely delivery.", cf4: "More frequent check-ins would be nice." },
      completed: true,
    },
    {
      formId: customerFeedbackForm.id,
      answers: { cf1: "Satisfied", cf2: ["Financial Advisory"], cf3: "Helpful insights for our business growth." },
      completed: true,
    },
  ]);

  log("Database seeded successfully");
}
