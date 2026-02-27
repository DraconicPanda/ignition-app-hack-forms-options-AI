# FormFlow - Replit.md

## Overview

FormFlow is a web application for creating and managing client intake forms. It's designed for service businesses (like accounting firms) to collect client information, qualify leads, and gather customer feedback. The app lets users build multi-question forms with intro/completion messages, share them publicly via a link, and track responses.

Core features:
- Create and edit forms with multiple question types (short text, long text, single choice, multiple choice)
- Live preview of forms before publishing
- Public-facing form submission page for clients
- Response tracking with completed/awaiting counts
- Duplicate and delete forms
- Database seeded with sample forms on first run
- Gemini AI integration with an editable AI Prompt component
- Component Library page for showcasing custom components

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack TypeScript Monorepo

The project is a single repository with three main areas:
- `client/` — React frontend (Vite)
- `server/` — Express backend (Node.js)
- `shared/` — Shared types and database schema used by both

This monorepo approach means the frontend and backend share the same TypeScript types and Zod validation schemas, eliminating duplication and keeping data contracts in sync.

### Frontend Architecture

- **Framework:** React 18 with TypeScript
- **Routing:** Wouter (lightweight client-side router)
- **Data Fetching:** TanStack React Query with a custom `apiRequest` wrapper (`client/src/lib/queryClient.ts`)
- **UI Components:** shadcn/ui (Radix UI primitives + Tailwind CSS) with the "new-york" style
- **Styling:** Tailwind CSS with CSS variables for theming (light/dark mode support built into `index.css`)
- **Form Handling:** React Hook Form + Zod resolvers

Key pages:
- `/forms` — List all forms with response counts
- `/forms/new` — Create a new form
- `/forms/:id/edit` — Edit an existing form
- `/forms/:id` — View form details and responses (preview + response table tabs)
- `/f/:id` — Public-facing form page for respondents
- `/proposals` — List all proposals with status tabs, search, and total value
- `/proposals/new` — Create a new proposal (7-step wizard)
- `/proposals/:id/edit` — Edit an existing proposal
- `/services` — Services library with category tabs, search, and pricing table
- `/components` — Component Library showcase page

Custom components:
- `client/src/components/custom/AiPrompt.tsx` — AI Prompt component with Gemini integration (model selector, prompt input, response display, copy-to-clipboard)

Proposals wizard steps: General → Services → Payments → Terms → Documents → Presentation → Send

The sidebar (`AppSidebar`) shows navigation for Home, Proposals, Clients, Services, Payments, Forms, Templates, Components, Settings, and Help.

### Backend Architecture

- **Framework:** Express 5 (with `tsx` for TypeScript execution in dev)
- **Pattern:** Storage abstraction layer (`IStorage` interface in `server/storage.ts`) backed by `DatabaseStorage` class — makes it easy to swap implementations
- **API Routes:** Defined in `server/routes.ts`, all prefixed with `/api/`
- **Dev Server:** Vite runs in middleware mode inside the Express server for HMR during development (`server/vite.ts`)
- **Production:** Client is built with Vite to `dist/public/`, server is bundled with esbuild to `dist/index.cjs`

### Database

- **Database:** PostgreSQL
- **ORM:** Drizzle ORM with `drizzle-zod` for schema-to-Zod type generation
- **Schema location:** `shared/schema.ts` (shared between frontend and backend)
- **Tables:**
  - `users` — id (uuid), username, password
  - `forms` — id, name, description, introMessage, completionMessage, questions (JSONB array), createdAt, updatedAt
  - `formResponses` — id, formId, answers (JSONB), completed, submittedAt
  - `proposals` — id, name, client, status, startDate, endDate, value (cents), autoExpire, autoExpireDays, contractStartType, contractStartDate, contractLength, services (JSONB), paymentMethods (JSONB), requirePaymentDetails, termsContent, documents (JSONB), presentationEmail, presentationIntro, presentationNextSteps, createdAt
  - `service_items` — id, name, category, description (HTML), priceType, billingMode, price (cents), state, createdAt
- **Questions** are stored as a JSONB column (typed array of `Question` objects) rather than a separate table
- **Services/Documents** in proposals are stored as JSONB arrays
- **Service items** are seeded from CSV (41 services across 10 categories: Accounting, Advisory, Auditing, Bookkeeping, Other, Payroll, Reporting, Software, Taxation, Training)
- **Migrations:** Managed via `drizzle-kit`, config in `drizzle.config.ts`
- **Seeding:** `server/seed.ts` auto-seeds sample forms on first run if no forms exist

### Authentication

A `users` table and `IStorage` user methods exist (getUser, getUserByUsername, createUser) but authentication is not yet wired up in routes. The schema includes password storage but no session/auth middleware is currently active.

### Build System

- **Dev:** `tsx server/index.ts` starts Express + Vite middleware together
- **Build:** Custom `script/build.ts` runs Vite build (client) then esbuild (server) sequentially
- **Server bundle:** esbuild bundles key server dependencies (listed in allowlist) for faster cold starts; other deps remain external

## External Dependencies

### Core Runtime
- **PostgreSQL** — Primary database, requires `DATABASE_URL` environment variable
- **`pg`** — Node.js PostgreSQL driver
- **Drizzle ORM** — Type-safe SQL query builder and schema manager

### Frontend Libraries
- **Radix UI** — Unstyled accessible component primitives (accordion, dialog, dropdown, select, tabs, etc.)
- **TanStack React Query** — Server state management and caching
- **Wouter** — Client-side routing
- **Tailwind CSS** — Utility-first CSS framework
- **shadcn/ui** — Component library built on Radix + Tailwind
- **date-fns** — Date formatting utilities
- **Embla Carousel** — Carousel component
- **Recharts** — Chart components (included in UI kit)
- **Vaul** — Drawer component
- **cmdk** — Command palette component
- **react-hook-form** + **@hookform/resolvers** — Form state management

### AI Integration
- **Gemini AI** — Via Replit AI Integrations (no API key needed; billed to credits)
- **@google/genai** — Google Generative AI SDK
- **Available models:** gemini-2.5-flash, gemini-2.5-pro, gemini-3-flash-preview, gemini-3-pro-preview, gemini-3.1-pro-preview
- **Boilerplate:** `server/replit_integrations/` contains scaffolded chat, image, and batch processing utilities (not all actively used)
- **API endpoint:** `POST /api/gemini/generate` — accepts `{ prompt, model }` and returns `{ text, model }`
- **Environment vars:** `AI_INTEGRATIONS_GEMINI_API_KEY`, `AI_INTEGRATIONS_GEMINI_BASE_URL` (auto-set by Replit)

### Backend Libraries
- **express-session** + **connect-pg-simple** — Session management (available but not yet fully wired)
- **passport** + **passport-local** — Authentication (available but not yet fully wired)
- **nanoid** — Short unique ID generation
- **zod** + **zod-validation-error** — Runtime validation and schema parsing

### Build/Dev Tools
- **Vite** + **@vitejs/plugin-react** — Frontend bundler and dev server
- **esbuild** — Server bundler for production
- **tsx** — TypeScript execution for dev and build scripts
- **@replit/vite-plugin-runtime-error-modal** — Shows runtime errors as overlays in dev
- **@replit/vite-plugin-cartographer** + **@replit/vite-plugin-dev-banner** — Replit-specific dev enhancements (only active in Replit environment)

### Environment Variables Required
- `DATABASE_URL` — PostgreSQL connection string (required at startup; throws if missing)