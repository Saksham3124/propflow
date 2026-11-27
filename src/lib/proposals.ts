import { supabase, isSupabaseConfigured } from './supabase';
import { Proposal, CreateProposalInput, UpdateProposalInput, LineItem } from '@/types/proposal';

// In-memory fallback proposals for development and demo mode when Supabase credentials are not yet configured
let fallbackProposals: Proposal[] = [
  {
    id: 'f8d1c92a-3e4b-4a5c-8d1e-9f0a1b2c3d4e',
    client_name: 'Acme Corporation',
    project_title: 'Brand Identity & Web Application Redesign',
    summary: 'Comprehensive end-to-end design refresh including brand identity guidelines, design system in Figma, and a high-performance Next.js marketing portal.',
    timeline: '4 Weeks (Sprint delivery: Week 2 wireframes, Week 4 final release)',
    line_items: [
      { description: 'Brand Discovery & Design System Architecture', amount: 2500 },
      { description: 'Interactive High-Fidelity UI/UX Prototypes', amount: 3500 },
      { description: 'Next.js & Tailwind CSS Frontend Development', amount: 4500 },
      { description: 'SEO Optimization & Performance Auditing', amount: 1000 },
    ],
    total_amount: 11500,
    status: 'Sent',
    client_feedback: null,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'd4e2a1b9-7c8d-4e9f-0a1b-2c3d4e5f6a7b',
    client_name: 'Nexus Cloud Labs',
    project_title: 'SaaS Multi-Tenant Database Architecture',
    summary: 'Designing partitioned PostgreSQL clusters and edge connection pooling.',
    timeline: '3 Weeks',
    line_items: [
      { description: 'Data Modeling & Partitioning Schemas', amount: 3200 },
      { description: 'Connection Pooler Benchmarking & Tuning', amount: 2600 },
    ],
    total_amount: 5800,
    status: 'Changes Requested',
    client_feedback: "Could we extend the timeline by 1 week to include load testing with synthetic traffic, and add a staging drill?",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'b7a2d4e8-5f1c-4b6a-9e2d-0a1b2c3d4e5f',
    client_name: 'Starlight Ventures',
    project_title: 'Fintech Mobile App MVP Prototype',
    summary: 'Rapid MVP development for a cross-platform seed-stage fintech investment dashboard with real-time portfolio analytics.',
    timeline: '6 Weeks',
    line_items: [
      { description: 'Product Architecture & API Specification', amount: 3000 },
      { description: 'Dashboard Core Module & State Management', amount: 5000 },
      { description: 'Security Review & Production Hardening', amount: 2000 },
    ],
    total_amount: 10000,
    status: 'Approved',
    client_feedback: null,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'c9e3f5a1-6a2b-4c7d-0e3f-1a2b3c4d5e6f',
    client_name: 'HyperScale Media',
    project_title: 'Content Automation & Client Billing Pipeline',
    summary: 'Automating proposal-to-invoice workflows and recurring retainer client billing dashboards.',
    timeline: '2 Weeks',
    line_items: [
      { description: 'Workflow Automation Mapping & Setup', amount: 1800 },
      { description: 'Custom Billing & Webhook Integrations', amount: 2400 },
    ],
    total_amount: 4200,
    status: 'Draft',
    client_feedback: null,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function calculateTotal(line_items: LineItem[] = []): number {
  return line_items.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
}

export async function getProposals(): Promise<Proposal[]> {
  if (isSupabaseConfigured() && supabase) {
    const { data, error } = await supabase
      .from('proposals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase getProposals error:', error);
      return fallbackProposals;
    }
    return (data || []).map(normalizeProposal);
  }

  return [...fallbackProposals].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function getProposalById(id: string): Promise<Proposal | null> {
  if (isSupabaseConfigured() && supabase) {
    const { data, error } = await supabase
      .from('proposals')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      console.error('Supabase getProposalById error:', error);
      const fallback = fallbackProposals.find((p) => p.id === id);
      return fallback ? normalizeProposal(fallback) : null;
    }
    return normalizeProposal(data);
  }

  const found = fallbackProposals.find((p) => p.id === id);
  return found ? normalizeProposal(found) : null;
}

export async function createProposal(input: CreateProposalInput): Promise<Proposal> {
  const line_items = input.line_items || [];
  const total_amount = calculateTotal(line_items);
  const status = input.status || 'Draft';
  const client_feedback = input.client_feedback || null;

  if (isSupabaseConfigured() && supabase) {
    const { data, error } = await supabase
      .from('proposals')
      .insert([
        {
          client_name: input.client_name,
          project_title: input.project_title,
          summary: input.summary || '',
          timeline: input.timeline || '',
          line_items: line_items,
          total_amount: total_amount,
          status: status,
          client_feedback: client_feedback,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Supabase createProposal error:', error);
      throw new Error(`Failed to create proposal: ${error.message}`);
    }
    return normalizeProposal(data);
  }

  // Fallback in-memory creation
  const newProposal: Proposal = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `prop-${Date.now()}`,
    client_name: input.client_name,
    project_title: input.project_title,
    summary: input.summary || '',
    timeline: input.timeline || '',
    line_items: line_items,
    total_amount: total_amount,
    status: status,
    client_feedback: client_feedback,
    created_at: new Date().toISOString(),
  };

  fallbackProposals.unshift(newProposal);
  return normalizeProposal(newProposal);
}

export async function updateProposal(
  id: string,
  updates: UpdateProposalInput
): Promise<Proposal | null> {
  const payload: Record<string, any> = {};

  if (updates.client_name !== undefined) payload.client_name = updates.client_name;
  if (updates.project_title !== undefined) payload.project_title = updates.project_title;
  if (updates.summary !== undefined) payload.summary = updates.summary;
  if (updates.timeline !== undefined) payload.timeline = updates.timeline;
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.client_feedback !== undefined) payload.client_feedback = updates.client_feedback;

  if (updates.line_items !== undefined) {
    payload.line_items = updates.line_items;
    if (updates.total_amount === undefined) {
      payload.total_amount = calculateTotal(updates.line_items);
    }
  }

  if (updates.total_amount !== undefined) {
    payload.total_amount = Number(updates.total_amount) || 0;
  }

  if (isSupabaseConfigured() && supabase) {
    const { data, error } = await supabase
      .from('proposals')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase updateProposal error:', error);
      throw new Error(`Failed to update proposal: ${error.message}`);
    }
    return normalizeProposal(data);
  }

  // Fallback in-memory update
  const index = fallbackProposals.findIndex((p) => p.id === id);
  if (index === -1) {
    return null;
  }

  const existing = fallbackProposals[index];
  const updated: Proposal = {
    ...existing,
    ...payload,
    line_items: payload.line_items !== undefined ? payload.line_items : existing.line_items,
    total_amount:
      payload.total_amount !== undefined
        ? payload.total_amount
        : payload.line_items !== undefined
        ? calculateTotal(payload.line_items)
        : existing.total_amount,
  };

  fallbackProposals[index] = updated;
  return normalizeProposal(updated);
}

export async function deleteProposal(id: string): Promise<boolean> {
  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase.from('proposals').delete().eq('id', id);
    if (error) {
      console.error('Supabase deleteProposal error:', error);
      return false;
    }
    return true;
  }

  const initialLen = fallbackProposals.length;
  fallbackProposals = fallbackProposals.filter((p) => p.id !== id);
  return fallbackProposals.length < initialLen;
}

function normalizeProposal(raw: any): Proposal {
  let lineItems: LineItem[] = [];
  if (Array.isArray(raw.line_items)) {
    lineItems = raw.line_items.map((item: any) => ({
      description: String(item.description || ''),
      amount: Number(item.amount) || 0,
    }));
  } else if (typeof raw.line_items === 'string') {
    try {
      const parsed = JSON.parse(raw.line_items);
      if (Array.isArray(parsed)) {
        lineItems = parsed.map((item: any) => ({
          description: String(item.description || ''),
          amount: Number(item.amount) || 0,
        }));
      }
    } catch {
      lineItems = [];
    }
  }

  return {
    id: String(raw.id),
    client_name: String(raw.client_name || ''),
    project_title: String(raw.project_title || ''),
    summary: raw.summary ? String(raw.summary) : '',
    timeline: raw.timeline ? String(raw.timeline) : '',
    line_items: lineItems,
    total_amount: Number(raw.total_amount) || calculateTotal(lineItems),
    status: (['Draft', 'Sent', 'Approved', 'Changes Requested'].includes(raw.status)
      ? raw.status
      : 'Draft') as Proposal['status'],
    client_feedback: raw.client_feedback ? String(raw.client_feedback) : null,
    created_at: raw.created_at || new Date().toISOString(),
  };
}
