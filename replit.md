# Ignition — Proposal & Invoice Management App

A full-stack business management tool for freelancers and agencies. Built with React, Express, TypeScript, and shadcn/ui.

## Features

- **Dashboard** — Metrics overview: revenue, collected, outstanding, acceptance rate, recent proposals, outstanding invoices
- **Clients** — Manage clients with status (prospect, client, inactive), contact info, notes
- **Proposals** — Create/edit proposals with dynamic line items, send to clients
- **Invoices** — Track invoices with due dates, status (unpaid, paid, overdue, void)
- **Payments** — Record payments against invoices, track payment methods
- **Client View** — Public proposal page where clients can accept or decline

## UI Components

- **TopNav** — Minimal top bar with sidebar toggle
- **AppSidebar** — Dark navy sidebar matching Ignition branding, with "Create new" green dropdown, main nav (Home, Deals, Proposals, Payments, Clients, Services, Forms), secondary nav (Apps, Settings, Help), "Refer & earn" button, and user info footer
- **StatusBadge / ClientStatusBadge / InvoiceStatusBadge** — Client statuses display as "Lead" (prospect/amber), "Active" (client/green), "Inactive" (gray) with rounded pill badges
- **Clients page** — Table-based layout with filter tabs (All, Leads, Active, Inactive), search bar, result count, and action buttons (Create proposal, Request payment method, Archive)

## Architecture

- **Frontend:** React + TypeScript + Wouter (routing) + TanStack Query + shadcn/ui + Tailwind CSS
- **Backend:** Express.js REST API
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

## Pages

- `/` — Dashboard
- `/clients` — Client list
- `/proposals` — Proposal list
- `/proposals/new` — New proposal editor
- `/proposals/:id/edit` — Edit existing proposal
- `/invoices` — Invoice list
- `/payments` — Payment list
- `/view/:token` — Client-facing proposal view (no sidebar)
