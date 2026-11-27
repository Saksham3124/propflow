-- Migration: Create proposals table for PropFlow
-- Client Proposal and Invoice Portal for freelancers and agencies

create extension if not exists "pgcrypto";

-- Create proposals table
create table if not exists public.proposals (
    id uuid primary key default gen_random_uuid(),
    client_name text not null,
    project_title text not null,
    summary text,
    timeline text,
    line_items jsonb default '[]'::jsonb,
    total_amount numeric default 0,
    status text not null default 'Draft' check (status in ('Draft', 'Sent', 'Approved', 'Changes Requested')),
    client_feedback text,
    created_at timestamptz not null default now()
);

-- Indexes for performance
create index if not exists idx_proposals_status on public.proposals (status);
create index if not exists idx_proposals_created_at on public.proposals (created_at desc);

-- Enable Row Level Security (RLS)
alter table public.proposals enable row level security;

-- Zero authentication walls: Allow public read, insert, and update
create policy "Allow public read access to proposals"
    on public.proposals
    for select
    using (true);

create policy "Allow public insert access to proposals"
    on public.proposals
    for insert
    with check (true);

create policy "Allow public update access to proposals"
    on public.proposals
    for update
    using (true)
    with check (true);

create policy "Allow public delete access to proposals"
    on public.proposals
    for delete
    using (true);

-- Seed data for instant preview and testing
insert into public.proposals (client_name, project_title, summary, timeline, line_items, total_amount, status)
values
(
    'Acme Corporation',
    'Brand Identity & Web Application Redesign',
    'Comprehensive end-to-end design refresh including brand identity guidelines, design system in Figma, and a high-performance Next.js marketing portal.',
    '4 Weeks (Sprint delivery: Week 2 wireframes, Week 4 final release)',
    '[
        {"description": "Brand Discovery & Design System Architecture", "amount": 2500},
        {"description": "Interactive High-Fidelity UI/UX Prototypes", "amount": 3500},
        {"description": "Next.js & Tailwind CSS Frontend Development", "amount": 4500},
        {"description": "SEO Optimization & Performance Auditing", "amount": 1000}
    ]'::jsonb,
    11500,
    'Sent'
),
(
    'Starlight Ventures',
    'Fintech Mobile App MVP Prototype',
    'Rapid MVP development for a cross-platform seed-stage fintech investment dashboard with real-time portfolio analytics.',
    '6 Weeks',
    '[
        {"description": "Product Architecture & API Specification", "amount": 3000},
        {"description": "Dashboard Core Module & State Management", "amount": 5000},
        {"description": "Security Review & Production Hardening", "amount": 2000}
    ]'::jsonb,
    10000,
    'Approved'
),
(
    'HyperScale Media',
    'Content Automation & Client Billing Pipeline',
    'Automating proposal-to-invoice workflows and recurring retainer client billing dashboards.',
    '2 Weeks',
    '[
        {"description": "Workflow Automation Mapping & Setup", "amount": 1800},
        {"description": "Custom Billing & Webhook Integrations", "amount": 2400}
    ]'::jsonb,
    4200,
    'Draft'
);
