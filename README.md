# PropFlow — Client Proposal & Invoice Portal

**PropFlow** is a modern, full-stack B2B SaaS web application designed for freelancers and creative/technical agencies to manage client proposals, generate live invoices with instant client approval, and interactively automate proposal lifecycles via the **Model Context Protocol (MCP)** using Claude.

> **Zero AI SDK Policy**: Built purely with Next.js (App Router, TypeScript, Tailwind CSS) and Supabase PostgreSQL. No AI APIs or LLM SDKs are bundled into the codebase. Instead, it exposes a compliant remote MCP server endpoint (`/api/mcp`) so external agents (like Claude Desktop) can interface with it directly.

---

## 🌟 Key Features

### 1. Founder Dashboard (`/`)
- **Executive Metrics**: Live calculation of **Total Proposals**, **Pending Value** (Drafts + Sent), and **Approved Value** (Closed revenue).
- **Proposals Table**: Search, filter by status (`Draft`, `Sent`, `Approved`), copy client links in one click, and access the editor.
- **Claude MCP Integration Banner & Modal**: Displays the live MCP URL with one-click copy and turnkey `claude_desktop_config.json` configuration guides.

### 2. Founder Proposal & Invoice Editor (`/edit/[id]`)
- **Metadata Management**: Edit Client Name, Project Title, Timeline, Milestones, and Status.
- **Dynamic Line Items**: Add, edit, and remove itemized deliverables with real-time live total calculation.
- **One-Click Sharing**: Copy client-facing link or jump straight to the preview.

### 3. Client Portal (`/p/[id]`)
- **Client-Facing Presentation**: High-trust, printable invoice and proposal view.
- **Print & PDF Support**: Dedicated print stylesheet (`@media print`) that removes interactive buttons and formats the proposal as a crisp PDF invoice.
- **Prominent "Approve Proposal" Button**: Instantly marks the proposal as `Approved` in Supabase and displays an official confirmation badge.

### 4. Remote MCP Server (`/api/mcp`)
Exposes standard Model Context Protocol tools over Streamable HTTP and SSE:
- `create_proposal`: Accepts client details, project scope, timeline, and line items. Computes the total amount, saves to Supabase, and returns proposal ID, live edit URL, and client portal approval link.
- `list_proposals`: Retrieves all proposals with ID, client name, project title, total amount, and status.
- `update_proposal`: Updates any fields or advances status for an existing proposal by ID.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Migration (Supabase PostgreSQL)
Run the SQL migration in your Supabase SQL Editor:
- [001_create_proposals.sql](file:///d:/c/yolopay/supabase/migrations/001_create_proposals.sql)

This script:
1. Creates the `proposals` table with UUID primary key, client and project metadata, JSONB line items, total amount, and status check constraints.
2. Configures Row Level Security (RLS) policies allowing public access with zero authentication walls.
3. Seeds realistic sample proposals for immediate testing.

### 3. Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Fill in your Supabase project credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

*(Note: If environment variables are omitted, PropFlow gracefully falls back to instant demo mode with full CRUD functionality.)*

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

---

## 🤖 Connecting Claude Desktop (MCP)

To enable Claude to draft proposals, calculate totals, and send client links from conversation, add the following to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "propflow": {
      "url": "http://localhost:3000/api/mcp"
    }
  }
}
```

### Config File Location:
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

Restart Claude Desktop. You can now prompt Claude:
> *"Create a $7,500 proposal for Acme Corp for a 3-week Next.js migration with two line items."*

Claude will call `create_proposal` and return the live edit and client approval links!
