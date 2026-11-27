'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  DollarSign,
  Calendar,
  User,
  Folder,
  FileText,
  AlertCircle,
  MessageSquareQuote,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { StatusBadge } from '@/components/StatusBadge';
import { Proposal, ProposalStatus, LineItem } from '@/types/proposal';

interface EditProposalPageProps {
  params: Promise<{ id: string }>;
}

export default function EditProposalPage({ params }: EditProposalPageProps) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const isNew = id === 'new';
  const router = useRouter();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [origin, setOrigin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form state
  const [clientName, setClientName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [timeline, setTimeline] = useState('');
  const [status, setStatus] = useState<ProposalStatus>('Draft');
  const [clientFeedback, setClientFeedback] = useState<string | null>(null);
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { description: 'Initial Discovery & Architecture', amount: 1500 },
    { description: 'Design & Implementation Sprint', amount: 3500 },
  ]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (!isNew) {
      fetchProposal();
    }
  }, [id, isNew]);

  const fetchProposal = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/proposals/${id}`);
      if (!res.ok) {
        throw new Error('Proposal not found');
      }
      const data = await res.json();
      if (data.proposal) {
        const p: Proposal = data.proposal;
        setClientName(p.client_name || '');
        setProjectTitle(p.project_title || '');
        setSummary(p.summary || '');
        setTimeline(p.timeline || '');
        setStatus(p.status || 'Draft');
        setClientFeedback(p.client_feedback || null);
        setLineItems(
          Array.isArray(p.line_items) && p.line_items.length > 0
            ? p.line_items
            : [{ description: '', amount: 0 }]
        );
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load proposal');
    } finally {
      setLoading(false);
    }
  };

  // Live Total Amount calculation
  const totalAmount = lineItems.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);

  // Line item manipulation
  const handleLineItemChange = (index: number, field: keyof LineItem, value: any) => {
    const updated = [...lineItems];
    if (field === 'amount') {
      updated[index].amount = Number(value) || 0;
    } else {
      updated[index].description = String(value);
    }
    setLineItems(updated);
  };

  const addLineItem = () => {
    setLineItems([...lineItems, { description: '', amount: 0 }]);
  };

  const removeLineItem = (index: number) => {
    if (lineItems.length === 1) {
      setLineItems([{ description: '', amount: 0 }]);
      return;
    }
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !projectTitle.trim()) {
      alert('Please enter both client name and project title.');
      return;
    }

    try {
      setSaving(true);
      setErrorMsg('');

      const payload = {
        client_name: clientName,
        project_title: projectTitle,
        summary,
        timeline,
        status,
        client_feedback: clientFeedback,
        line_items: lineItems.filter((i) => i.description.trim() || i.amount > 0),
        total_amount: totalAmount,
      };

      if (isNew) {
        const res = await fetch('/api/proposals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create proposal');
        setSaveSuccess(true);
        setTimeout(() => {
          router.push(`/edit/${data.proposal.id}`);
        }, 1000);
      } else {
        const res = await fetch(`/api/proposals/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to save proposal');
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving proposal');
    } finally {
      setSaving(false);
    }
  };

  const copyClientLink = () => {
    if (isNew) return;
    const clientUrl = `${origin || window.location.origin}/p/${id}`;
    navigator.clipboard.writeText(clientUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Navigation & Actions Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-xs"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {isNew ? 'New Client Proposal' : 'Edit Proposal'}
                </h1>
                {!isNew && <StatusBadge status={status} size="sm" />}
              </div>
              <p className="text-xs text-slate-500">
                {isNew
                  ? 'Craft an itemized proposal with live totals and generate client links.'
                  : `ID: ${id}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {!isNew && (
              <>
                <button
                  type="button"
                  onClick={copyClientLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium border border-slate-200 shadow-xs transition-colors"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700 font-semibold">Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-400" />
                      <span>Copy Client Link</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/p/${id}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-medium transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Preview Client View</span>
                </Link>
              </>
            )}

            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-indigo-200 transition-all active:scale-95"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : saveSuccess ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isNew ? 'Create Proposal' : 'Save Changes'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {saveSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
            <Check className="w-5 h-5 shrink-0 text-emerald-600" />
            <span>
              Proposal successfully saved! The live client view and proposal state have been updated.
            </span>
          </div>
        )}

        {/* Highlighted Amber Callout Card for Client Feedback */}
        {clientFeedback && (
          <div className="bg-gradient-to-r from-amber-50 via-amber-50/90 to-amber-100/60 border-2 border-amber-300 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                  <MessageSquareQuote className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-amber-950">
                      Client Requested Changes
                    </h3>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 border border-amber-300">
                      Feedback
                    </span>
                  </div>
                  <p className="text-xs text-amber-800">
                    The client submitted revision notes. Review scope, deliverables, or timeline below to accommodate them.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (confirm('Clear client revision notes?')) {
                    setClientFeedback(null);
                  }
                }}
                className="text-xs text-amber-700 hover:text-amber-900 underline font-medium shrink-0"
              >
                Clear Note
              </button>
            </div>
            <div className="bg-white/95 border border-amber-200 rounded-xl p-4 text-sm font-medium text-slate-800 leading-relaxed shadow-xs">
              "{clientFeedback}"
            </div>
          </div>
        )}

        {loading ? (
          <div className="p-16 text-center text-slate-400">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Loading proposal details...
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            {/* General Project Info Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <Folder className="w-4 h-4 text-indigo-600" />
                Project & Client Overview
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Client Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Corporation"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-900"
                  />
                </div>

                {/* Project Title */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Folder className="w-3.5 h-3.5 text-slate-400" />
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Brand Identity & Web App Redesign"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-900"
                  />
                </div>

                {/* Timeline */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Timeline & Milestones
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 4 Weeks (Sprint 1: Architecture, Sprint 2: UI)"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
                  />
                </div>

                {/* Status Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Proposal Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProposalStatus)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-900"
                  >
                    <option value="Draft">Draft (Internal planning)</option>
                    <option value="Sent">Sent (Awaiting client approval)</option>
                    <option value="Changes Requested">Changes Requested (Client asked for revisions)</option>
                    <option value="Approved">Approved (Closed & confirmed)</option>
                  </select>
                </div>
              </div>

              {/* Summary / Scope */}
              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  Project Scope & Summary
                </label>
                <textarea
                  rows={3}
                  placeholder="Detail the scope of work, key deliverables, expectations, and goals..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
                />
              </div>
            </div>

            {/* Line Items & Total Calculation Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    Itemized Deliverables & Pricing
                  </h3>
                  <p className="text-xs text-slate-500">
                    Add or modify deliverables. The total amount updates in real time.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addLineItem}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Line Item</span>
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <div className="grid grid-cols-12 gap-3 px-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <span className="col-span-8 sm:col-span-9">Deliverable Description</span>
                  <span className="col-span-3 sm:col-span-2 text-right">Amount (USD)</span>
                  <span className="col-span-1 text-center">Remove</span>
                </div>

                {lineItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-3 items-center bg-slate-50/70 hover:bg-slate-50 p-2 rounded-xl border border-slate-200/60 transition-colors"
                  >
                    {/* Description */}
                    <div className="col-span-8 sm:col-span-9">
                      <input
                        type="text"
                        placeholder="e.g. Next.js & Tailwind CSS Frontend Development"
                        value={item.description}
                        onChange={(e) =>
                          handleLineItemChange(idx, 'description', e.target.value)
                        }
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    {/* Amount */}
                    <div className="col-span-3 sm:col-span-2">
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                          $
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          placeholder="0"
                          value={item.amount === 0 ? '' : item.amount}
                          onChange={(e) =>
                            handleLineItemChange(idx, 'amount', e.target.value)
                          }
                          className="w-full pl-6 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-right font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    {/* Remove Action */}
                    <div className="col-span-1 flex justify-center">
                      <button
                        type="button"
                        onClick={() => removeLineItem(idx)}
                        className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Live Total Calculation Summary Box */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl">
                <div className="text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Live Calculation: </span>
                  Sum of {lineItems.length} line {lineItems.length === 1 ? 'item' : 'items'}.
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                    Total Amount:
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600 tracking-tight">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Form Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                href="/"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-white text-sm font-medium transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold shadow-md shadow-indigo-200 transition-all active:scale-95"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{isNew ? 'Create Proposal' : 'Save Changes'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
