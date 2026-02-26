# Ignition — Proposal Management App

A full-stack proposal management tool for freelancers and agencies. Built with React, Express, TypeScript, and shadcn/ui.

## Features

- **Dashboard** — Metrics overview: revenue, pending value, acceptance rate, recent proposals
- **Proposal List** — Searchable, filterable list with status badges and action menus
- **Proposal Editor** — Create/edit proposals with dynamic line items, auto-calculated totals, notes
- **Send to Client** — Generate a shareable client link
- **Client View** — Public proposal page where clients can accept or decline

## Architecture

- **Frontend:** React + TypeScript + Wouter (routing) + TanStack Query + shadcn/ui + Tailwind CSS
- **Backend:** Express.js REST API
- **Storage:** In-memory (MemStorage) — can be swapped to PostgreSQL
- **Shared:** Zod schemas in `shared/schema.ts` used by both frontend and backend

## Routes

- `GET /api/proposals` — list all proposals
- `GET /api/proposals/:id` — get single proposal
- `POST /api/proposals` — create proposal
- `PATCH /api/proposals/:id` — update proposal
- `DELETE /api/proposals/:id` — delete proposal
- `POST /api/proposals/:id/send` — mark as sent, generate client token
- `GET /api/client/:token` — public client view
- `POST /api/client/:token/accept` — accept proposal
- `POST /api/client/:token/decline` — decline proposal
- `GET /api/dashboard/metrics` — dashboard stats

## Pages

- `/` — Dashboard
- `/proposals` — Proposal list
- `/proposals/new` — New proposal editor
- `/proposals/:id/edit` — Edit existing proposal
- `/view/:token` — Client-facing proposal view (no sidebar)

## Run

```
npm run dev
```
