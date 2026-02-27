# Ignition — Proposal & Invoice Management App

A full-stack business management tool for freelancers and agencies. Built with React, Express, TypeScript, and shadcn/ui. Visual design matches the real Ignition app.

## Features

- **Dashboard** — Metrics overview: revenue, collected, outstanding, acceptance rate, recent proposals, outstanding invoices
- **Deals** — Kanban board with stages: New, Qualifying, Negotiating, Closed. Summary metrics (Open, Likely to win, At risk, Avg deal value)
- **Proposals** — Table with columns: Client, Proposal Name, Status, Start, End, Activity, Value. Filter tabs with counts (All, Draft, Awaiting acceptance, Lost, Accepted, Ending soon, Completed). Bulk actions (Send, Renew, Adjust pricing, More actions). Status mapping: sent→"Awaiting acceptance", declined→"Lost", accepted→"Completed". Activity shows relative dates.
- **Payments** — Split into 3 sub-pages:
  - **Billing** — Table of billing items with Client, Service Name, Bill on Date, Price Type, Amount
  - **Collections** — Table with Client, Invoice, Status, Billed On, Est. Payout, Payment Method, Payment Progress, Amount. Summary metrics
  - **Payouts** — Grouped list of payouts by arrival date with Complete badges and totals
- **Clients** — Table with status filters (All, Leads, Active, Inactive), search, action toolbar
- **Services** — Table with Name, Price Type, Billing Mode, Active Services, Price, Price Insights (star ratings)
- **Forms** — Table with Form Name, Completed, Awaiting Responses, Last Response. Form builder with AI generation, preview, public form view (/f/:id), response tracking, and "Create Proposal" action on completed responses
- **Proposal Builder** — 7-step wizard matching Ignition app: General (name, client, contract), Services (add from library with service type modal, optional toggle per service — optional services excluded from subtotals, AI suggests both optional and required services), Payments (Credit/Debit/ACH toggles), Terms (rich text editor with placeholders), Documents (signable documents table), Presentation (email/proposal preview with Introduction/Pricing/Next Steps sections), Send (summary with create & send)
- **Form-to-Proposal Workflow** — Complete flow: send inquiry form to client → client fills it out at public URL → view responses → "Create Proposal" button on each response → proposal editor auto-populates name from form data, shows context banner, and injects form answers into AI Suggest prompt for tailored service recommendations
- **Client View** — Public proposal page where clients can accept or decline
- **AI Prompt** — Interactive Gemini AI prompt editor: write, edit, and test prompts with model selection, response display, and copy-to-clipboard

## UI Components

- **TopNav** — Minimal top bar with sidebar toggle
- **AppSidebar** — Dark navy sidebar with:
  - "ignition" branding with Zap icon, Search/Notifications buttons
  - Green "Create new" dropdown (Proposal, Client, Deal)
  - Main nav: Home, Deals, Proposals, Payments (expandable: Billing/Collections/Payouts), Clients, Services, Forms, Templates (expandable)
  - Secondary nav: AI Prompt, Apps, Settings, Help
  - "Refer & earn" button and user info footer
- **StatusBadge / ClientStatusBadge / InvoiceStatusBadge** — Client statuses display as "Lead" (prospect/amber), "Active" (client/green), "Inactive" (gray) with rounded pill badges

## Architecture

- **Frontend:** React + TypeScript + Wouter (routing) + TanStack Query + shadcn/ui + Tailwind CSS
- **Backend:** Express.js REST API
- **AI:** Gemini via Replit AI Integrations (no API key needed, billed to credits)
- **Storage:** In-memory (MemStorage) with seed data
- **Shared:** Zod schemas in `shared/schema.ts` used by both frontend and backend

## API Routes

### Clients
- `GET /api/clients` — list all clients
- `GET /api/clients/:id` — get single client
- `POST /api/clients` — create client
- `PATCH /api/clients/:id` — update client
- `DELETE /api/clients/:id` — delete client

### Proposals
- `GET /api/proposals` — list all proposals
- `GET /api/proposals/:id` — get single proposal
- `POST /api/proposals` — create proposal
- `PATCH /api/proposals/:id` — update proposal
- `DELETE /api/proposals/:id` — delete proposal
- `POST /api/proposals/:id/send` — mark as sent, generate client token, auto-create invoice

### Invoices
- `GET /api/invoices` — list all invoices
- `GET /api/invoices/:id` — get single invoice
- `POST /api/invoices` — create invoice
- `PATCH /api/invoices/:id` — update invoice
- `DELETE /api/invoices/:id` — delete invoice

### Payments
- `GET /api/payments` — list all payments
- `POST /api/payments` — record payment (auto-marks invoice as paid)

### Client-facing
- `GET /api/client/:token` — public client view
- `POST /api/client/:token/accept` — accept proposal
- `POST /api/client/:token/decline` — decline proposal

### Dashboard
- `GET /api/dashboard/metrics` — all dashboard stats

### Forms
- `GET /api/forms` — list all forms
- `GET /api/forms/:id` — get single form
- `POST /api/forms` — create form
- `PATCH /api/forms/:id` — update form
- `DELETE /api/forms/:id` — delete form
- `POST /api/forms/:id/duplicate` — duplicate form
- `GET /api/forms/:id/responses` — list form responses
- `GET /api/forms/response-counts` — response count stats per form
- `GET /api/public/forms/:id` — public form view
- `POST /api/public/forms/:id/respond` — submit public form response

### Gemini AI
- `GET /api/gemini/models` — list available models
- `POST /api/gemini/generate` — generate content (body: `{prompt, model?}`)
- `POST /api/gemini/generate-form` — AI-generate form questions from prompt

## Pages

- `/` — Dashboard
- `/deals` — Deals kanban board
- `/proposals` — Proposals table
- `/proposals/new` — New proposal builder (7-step wizard)
- `/proposals/:id/edit` — Edit existing proposal (7-step wizard)
- `/payments/billing` — Billing table
- `/payments/collections` — Collections table
- `/payments/payouts` — Payouts list
- `/clients` — Client list
- `/services` — Services table
- `/forms` — Forms table with search, response counts, and action toolbar
- `/forms/new` — Form builder (add questions, AI generate, preview)
- `/forms/:id/edit` — Edit existing form
- `/forms/:id` — Form detail with responses table and preview tab
- `/f/:id` — Public form view (no sidebar, like client proposal view)
- `/ai-prompt` — AI Prompt editor (Gemini)
- `/view/:token` — Client-facing proposal view (no sidebar)
