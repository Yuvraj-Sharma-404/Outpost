<div align="center">

  <img src="public/brand/mascot-dark.png" alt="Outpost Mascot" width="96" height="96" />

  # Outpost

  ### An AI-Native Workspace for Collaborative Systems & Architecture

  <p align="center">
    Chat with an autonomous AI agent that draws on your infinite canvas and crafts living technical specs,<br />
    while your entire team collaborates in real time with live multiplayer sync.
  </p>

  <p align="center">
    <a href="#-key-features">Features</a> •
    <a href="#-system-architecture">Architecture</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-getting-started">Getting Started</a> •
    <a href="#-environment-variables">Configuration</a> •
    <a href="#-deployment">Deployment</a>
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-19.3-61dafb?style=for-the-badge&logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.0-3178c6?style=for-the-badge&logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma" alt="Prisma" />
    <img src="https://img.shields.io/badge/Google_Gemini-2.5-4285f4?style=for-the-badge&logo=google" alt="Google Gemini" />
    <img src="https://img.shields.io/badge/Cloudflare_Workers-Durable_Objects-f38020?style=for-the-badge&logo=cloudflare" alt="Cloudflare Workers" />
    <img src="https://img.shields.io/badge/License-MIT-amber?style=for-the-badge" alt="License" />
  </p>

</div>

---

## 📌 Overview

**Outpost** bridges the divide between visual brainstorming and technical execution. Traditional workflows force teams to maintain disjointed architecture diagrams in whiteboard tools and text specifications in separate wikis. When designs evolve, documents fall out of sync.

Outpost unifies these workflows into **paired dual-surface workspaces**:
- **One Canvas**: An infinite whiteboard powered by [tldraw](https://tldraw.dev) with custom entity-relationship modeling and multi-user sync.
- **One Living Doc**: A structured, block-based document editor powered by [BlockNote](https://www.blocknotejs.org) and [Yjs](https://yjs.dev) CRDTs.
- **One Autonomous Agent**: Powered by Google Gemini and the Vercel AI SDK, capable of reading both surfaces simultaneously, autonomously generating diagrams shape-by-shape, writing technical specs, and keeping canvas and documents synchronized.

---

## ✨ Key Features

### 🎨 Infinite Collaborative Canvas
- **Fluid Diagramming**: Design system architectures, user journeys, flowcharts, and state machines on an infinite vector canvas.
- **Custom ERD Table Shapes**: First-class database entity tables featuring typed columns (`UUID`, `VARCHAR`, `TIMESTAMP`), primary and foreign key indicators, and port-based relationship connectors.
- **Multiplayer Presence**: Real-time cursor tracking, live selection indicators, and optimistic local updates backed by Cloudflare Workers Durable Objects (`tldraw-sync`).

### 📝 Living Technical Documents
- **Notion-Style Block Editor**: Rich-text editing with support for markdown, headings, collapsible callouts, interactive checklists, code blocks, and data tables.
- **Conflict-Free Real-Time Sync**: Backed by Yjs CRDTs over Supabase Realtime channels for seamless simultaneous team editing.
- **Canvas-to-Spec Synthesis**: Convert canvas diagrams directly into formatted technical specifications, or generate architecture diagrams straight from document descriptions.

### 🤖 Autonomous Workspace AI Agent
- **Bi-Directional Context Awareness**: Understands the entire state of both your canvas shapes and document blocks in a single unified prompt.
- **Surgical Tool-Calling Execution**: Instead of returning raw unformatted text, the agent calls dedicated server tools (`createShape`, `createEntityTable`, `connectRelationship`, `insertDocContent`, `updateDocBlock`) to build diagrams and documents incrementally before your eyes.
- **Intelligent Layout Engine**: Built-in spatial collision-avoidance algorithms compute dynamic sizing, vertical and horizontal clearances, and hierarchical grouping automatically.

### 📋 Team Kanban Dashboard
- **Lifecycle Management**: Track workspaces across four core phases: `PLANNING`, `IN_PROGRESS`, `IN_REVIEW`, and `DONE`.
- **Frictionless Drag-and-Drop**: Built with `@hello-pangea/dnd` using fractional position math so reordering updates only the dragged card without rewriting entire tables.
- **Multi-Tenant Organization Switching**: Integrated with Clerk Organizations for instant context-switching between personal spaces and enterprise teams.

### 🔐 Multi-Tenancy, Sharing & Access Control
- **Role-Based Access Control**: Granular permissions (`org:admin`, `org:member`, `org:viewer`) enforced on both client routes and server-side mutations.
- **Tokenized Public Sharing**: Generate instant, revocable read-only public links (`/shared/[token]`) to share workspaces with external stakeholders without requiring an account.
- **Document & Canvas PDF Exports**: Export high-fidelity documents and canvas architectures to PDF for stakeholder sign-off.

### 🎬 Signature Design & Cinematic Transitions
- **Dark Topographic Identity**: Custom-designed dark aesthetic with warm amber accents, subtle topographic contour textures, and glowing ambient indicators.
- **5-Layer Staggered Curtain Transitions**: Full-screen route transitions with GPU-accelerated spring curves, route-aware destination indicators, and animated hairline progress tracks.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Browser Client (Next.js 16 + React 19)"]
        UI["Outpost App Shell & Dashboard"]
        Canvas["tldraw Canvas View"]
        Doc["BlockNote Document View"]
        AgentUI["Agent Sliding Chat Panel"]
    end

    subgraph AuthBilling["Identity & Billing"]
        Clerk["Clerk Auth & Organizations"]
        Billing["Clerk Plan Entitlements & Stripe"]
    end

    subgraph BackendServices["Backend & Edge Infrastructure"]
        NextServer["Next.js Route Handlers & Server Actions"]
        Gemini["Google Gemini 2.5 (Vercel AI SDK)"]
        CFSync["Cloudflare Worker (tldraw-sync Durable Object)"]
        SupaSync["Supabase Realtime (Yjs Document CRDTs)"]
        Prisma["Prisma ORM & Connection Pooler"]
        Postgres[(PostgreSQL Database)]
    end

    %% Client Interactions
    UI -->|Session / RBAC| Clerk
    UI -->|Plan Gating & Limits| Billing
    Canvas <-->|WebSocket Sync| CFSync
    Doc <-->|WebSocket / CRDT Sync| SupaSync
    AgentUI -->|Stream Chat / Tool Calls| NextServer

    %% Server Interactions
    NextServer -->|AI Stream & Tools| Gemini
    NextServer -->|Data Persistence| Prisma
    Prisma -->|Queries & Mutations| Postgres
    NextServer -->|Verify Permissions| Clerk
```

---

## 🛠️ Tech Stack

| Domain | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | [Next.js 16 (Turbopack)](https://nextjs.org) | App Router, Server Components, Streaming SSR |
| **UI Library** | [React 19](https://react.dev) | Modern concurrent rendering, Actions, optimistic UI |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) | Modern styling engine with dark theme & custom Radix UI primitives |
| **Whiteboard Canvas** | [tldraw v5](https://tldraw.dev) | Infinite canvas, custom entity shapes, spatial diagramming |
| **Rich Text Editor** | [BlockNote](https://www.blocknotejs.org) + [Yjs](https://yjs.dev) | Block-based collaborative document editor with CRDT synchronization |
| **AI Engine** | [Vercel AI SDK](https://sdk.vercel.ai) + [Google Gemini](https://ai.google.dev) | Streaming conversational agent with dynamic tool execution |
| **Database & ORM** | [Prisma 7](https://www.prisma.io) + [PostgreSQL](https://www.postgresql.org) | Type-safe schema modeling, migrations, and connection pooling |
| **Real-Time Canvas** | [Cloudflare Workers](https://workers.cloudflare.com) | Durable Objects SQLite sync server for low-latency canvas collaboration |
| **Authentication** | [Clerk](https://clerk.com) | Multi-tenant auth, organization memberships, and billing subscriptions |
| **Animations** | [Motion](https://motion.dev) + [GSAP](https://gsap.com) | 5-layer curtain transitions, micro-interactions, layout animations |

---

## 📂 Project Structure

```text
outpost/
├── actions/                  # Next.js Server Actions (user validation, workspace ops)
├── app/                      # Next.js App Router
│   ├── (auth)/               # Clerk authentication routes (sign-in, sign-up)
│   ├── (main)/               # Authenticated application surface
│   │   ├── dashboard/        # Kanban board & workspace overview
│   │   ├── workspace/[id]/   # Dual-surface workspace (Canvas + Doc + Agent)
│   │   └── workspaces/       # Workspaces management
│   ├── api/
│   │   └── agent/            # Vercel AI SDK streaming endpoint with Gemini tools
│   ├── shared/[token]/       # Public read-only workspace viewing
│   ├── globals.css           # Tailwind v4 styles, dark scrollbars, theme tokens
│   ├── layout.tsx            # Global layout with Clerk & Transition providers
│   └── page.tsx              # Product landing page with hero walkthrough
├── components/               # Reusable UI components
│   ├── PageTransition/       # 5-layer curtain transition system & animated loader
│   ├── TextType/             # Animated dynamic typing placeholder component
│   ├── ui/                   # shadcn/ui primitives (dialog, button, dropdown, etc.)
│   ├── AppShell.tsx          # Top-level shell with navigation and user dropdown
│   ├── PricingPlans.tsx      # Pricing comparison cards & plan modals
│   └── WorkspaceDialog.tsx   # Workspace creation and configuration modal
├── hooks/                    # Custom React hooks (keyboard shortcuts, transitions)
├── lib/                      # Core business logic & SDK initializations
│   ├── agent-canvas.ts       # Canvas manipulation tools (shapes, connections, ERD)
│   ├── agent-doc.ts          # BlockNote document tools (insert, rewrite, summarize)
│   ├── agent-tools.ts        # Zod tool definitions for Gemini function calling
│   ├── billing.ts            # Clerk billing entitlements & monthly prompt accounting
│   ├── plan-limits.ts        # Free vs Pro quota limits & upgrade configurations
│   ├── prisma.ts             # Prisma client instance with adapter pooling
│   └── supabase-yjs-provider.ts # Yjs doc sync over Supabase Realtime
├── prisma/
│   └── schema.prisma         # Database schema (User, Workspace, Doc, Canvas, AgentPrompt)
├── public/                   # Static brand assets, textures, mascots, videos
└── tldraw-sync/              # Standalone Cloudflare Worker for canvas collaboration
    ├── src/
    │   ├── TldrawRoom.ts     # Durable Object room managing canvas updates
    │   └── worker.ts         # Worker entrypoint handling WebSocket upgrades
    └── wrangler.toml         # Cloudflare Workers deployment configuration
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed and configured:
- **Node.js**: `v20.x` or later
- **Package Manager**: `npm`, `pnpm`, or `bun`
- **PostgreSQL Database**: [Supabase](https://supabase.com) (recommended) or [Neon](https://neon.tech)
- **Clerk Account**: [clerk.com](https://clerk.com) for authentication and organization features
- **Google AI Studio Key**: [aistudio.google.com](https://aistudio.google.com) for Gemini API access

---

### Step-by-Step Installation

#### 1. Clone the Repository
```bash
git clone https://github.com/your-username/outpost.git
cd outpost
```

#### 2. Install Project Dependencies
```bash
npm install
```

#### 3. Configure Environment Variables
Copy the `.env.example` file to create your local `.env`:
```bash
cp .env.example .env
```
Fill in your credentials in `.env` (refer to the [Environment Variables](#-environment-variables) section below for detailed instructions).

#### 4. Initialize Database & Generate Prisma Client
```bash
# Push the Prisma schema directly to your PostgreSQL database
npx prisma db push

# Generate the type-safe Prisma Client
npx prisma generate
```

#### 5. Run the Next.js Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view Outpost.

---

### Running the Real-Time Canvas Sync Server (Optional for Multi-User Sync)

For local multi-user real-time whiteboard collaboration, run the Cloudflare Workers sync server in a separate terminal:

```bash
cd tldraw-sync
npm install
npm run dev
```
This runs the local tldraw WebSocket synchronization server at `ws://localhost:5858`. Ensure your `.env` contains:
```env
NEXT_PUBLIC_TLDRAW_SYNC_URL=ws://localhost:5858
```

---

## ⚙️ Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | **Yes** | Clerk publishable key from your Clerk dashboard. |
| `CLERK_SECRET_KEY` | **Yes** | Clerk secret key for backend authentication & billing APIs. |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | **Yes** | Sign-in route path (`/sign-in`). |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | **Yes** | Sign-up route path (`/sign-up`). |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | **Yes** | Redirect destination after login (`/dashboard`). |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | **Yes** | Redirect destination after registration (`/dashboard`). |
| `DATABASE_URL` | **Yes** | PostgreSQL connection string (transaction pooler / pgbouncer recommended). |
| `DIRECT_URL` | **Yes** | Direct PostgreSQL session connection string for Prisma migrations. |
| `NEXT_PUBLIC_SUPABASE_URL` | **Yes** | Supabase project URL for real-time document CRDT synchronization. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Yes** | Supabase anon/publishable key. |
| `GOOGLE_GENERATIVE_AI_API_KEY` | **Yes** | Google Gemini API key powering the autonomous workspace agent. |
| `NEXT_PUBLIC_TLDRAW_SYNC_URL` | Optional | WebSocket URL of the tldraw sync server (`ws://localhost:5858` or Cloudflare Worker). |
| `NEXT_PUBLIC_TLDRAW_LICENSE_KEY` | Optional | tldraw license key for commercial deployments. |

---

## 📜 Available Scripts

In the project root, you can execute:

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server with Turbopack at `localhost:3000`. |
| `npm run build` | Compiles an optimized production build of the Next.js application. |
| `npm run start` | Runs the compiled production server. |
| `npm run lint` | Runs ESLint to check for code quality and style issues. |
| `npm run test` | Executes the complete Playwright end-to-end test suite. |
| `npm run test:headed` | Runs Playwright tests with a visible browser window. |
| `npm run test:ui` | Opens the interactive Playwright Test UI runner. |
| `npm run test:report` | Serves the generated Playwright HTML test report. |
| `npm run postinstall` | Automatically regenerates the Prisma client upon dependency installation. |

---

## 🧪 Testing with Playwright

Outpost includes a comprehensive end-to-end testing suite powered by [Playwright](https://playwright.dev).

### Running Tests

```bash
# Run all tests across desktop, laptop, tablet, and mobile viewports
npm run test

# Run tests with visible browser UI
npm run test:headed

# Launch interactive Playwright test runner UI
npm run test:ui

# Run a specific test suite
npx playwright test tests/e2e/routes/routes.spec.ts

# Run tests on a specific browser/viewport project
npx playwright test --project=Desktop-Chrome
npx playwright test --project=Mobile-Chrome
```

### Viewing Test Reports & Traces

After test execution, generate and inspect the detailed HTML report:
```bash
npm run test:report
```

For diagnosing failed tests, view the recorded trace file:
```bash
npx playwright show-trace test-results/<test-folder>/trace.zip
```

---

## 🚢 Deployment

### 1. Web Application (Vercel)
The Next.js application is pre-configured for one-click deployment on [Vercel](https://vercel.com):
1. Import your Git repository into Vercel.
2. Add all environment variables listed in `.env.example` in your Vercel Project Settings.
3. Deploy! The build command defaults to `next build` and output directory to `.next`.

### 2. Canvas Sync Server (Cloudflare Workers)
To deploy the `tldraw-sync` WebSocket room server:
```bash
cd tldraw-sync
npx wrangler login
npx wrangler deploy
```
Once deployed, copy your worker URL (e.g., `wss://outpost-tldraw-sync.<your-subdomain>.workers.dev`) and set it as `NEXT_PUBLIC_TLDRAW_SYNC_URL` in your production Next.js environment.

---

## 🛡️ License

This project is licensed under the [MIT License](LICENSE).
