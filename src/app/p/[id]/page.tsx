'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  FileText,
  Printer,
  CheckCircle2,
  Calendar,
  User,
  Clock,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
  Share2,
  Check,
  Receipt,
  Layers,
  MessageSquareQuote,
  Send,
  X,
  AlertCircle,
} from 'lucide-react';
import { Proposal } from '@/types/proposal';
import { StatusBadge } from '@/components/StatusBadge';

interface ClientPortalProps {
  params: Promise<{ id: string }>;
}

export default function ClientPortalPage({ params }: ClientPortalProps) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [justApproved, setJustApproved] = useState(false);
  const [justRequestedChanges, setJustRequestedChanges] = useState(false);
  const [showChangeRequestForm, setShowChangeRequestForm] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchProposal();
  }, [id]);

  const fetchProposal = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/proposals/${id}`);
      if (!res.ok) throw new Error('Proposal not found');
      const data = await res.json();
      if (data.proposal) {
        setProposal(data.proposal);
        if (data.proposal.client_feedback) {
          setFeedbackText(data.proposal.client_feedback);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error loading proposal');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!proposal || proposal.status === 'Approved') return;

    try {
      setApproving(true);
      const res = await fetch(`/api/proposals/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Approved' }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to approve proposal');

      setProposal(data.proposal);
      setJustApproved(true);
      setShowChangeRequestForm(false);
    } catch (err: any) {
      alert(`Error approving proposal: ${err.message}`);
    } finally {
      setApproving(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) {
      alert('Please enter your requested changes or feedback.');
      return;
    }

    try {
      setSubmittingFeedback(true);
      const res = await fetch(`/api/proposals/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'Changes Requested',
          client_feedback: feedbackText.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit change request');

      setProposal(data.proposal);
      setJustRequestedChanges(true);
      setShowChangeRequestForm(false);
    } catch (err: any) {
      alert(`Error submitting change request: ${err.message}`);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-slate-500">Loading client proposal & invoice...</p>
      </div>
    );
  }

  if (errorMsg || !proposal) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center space-y-4">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Proposal Not Found</h2>
          <p className="text-sm text-slate-500">
            {errorMsg || "The proposal you are looking for doesn't exist or has been removed."}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const isApproved = proposal.status === 'Approved' || justApproved;
  const hasRequestedChanges = proposal.status === 'Changes Requested' || justRequestedChanges;

  return (
    <div className="min-h-screen bg-slate-100/90 py-6 sm:py-10 px-3 sm:px-6 flex flex-col items-center">
      {/* Top Floating Control Bar (Hidden when printing) */}
      <div className="no-print max-w-4xl w-full mb-6 flex items-center justify-between bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-200/80 shadow-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Dashboard</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-semibold">Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Share Link</span>
              </>
            )}
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Main Proposal & Invoice Document Container */}
      <div className="print-card max-w-4xl w-full bg-white rounded-2xl shadow-xl border border-slate-200/90 overflow-hidden">
        {/* Document Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-indigo-900/50">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-xs">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                Prop<span className="text-indigo-400">Flow</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              CLIENT PROPOSAL & INVOICE
            </h1>
            <p className="text-xs text-indigo-200/80 font-mono">
              Reference: PROP-{proposal.id.slice(0, 8).toUpperCase()}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <div className="no-print">
              <StatusBadge status={proposal.status} size="lg" />
            </div>
            <span className="text-xs text-slate-300">
              Date Issued:{' '}
              {new Date(proposal.created_at).toLocaleDateString(undefined, {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>
        </div>

        {/* Changes Requested Confirmation Banner (If already requested) */}
        {!isApproved && hasRequestedChanges && proposal.client_feedback && (
          <div className="no-print bg-amber-50 border-b border-amber-200 p-5 sm:px-10 flex items-start gap-3.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-900">
                  Revision Request Submitted
                </span>
                <span className="text-xs text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full font-medium">
                  Awaiting Proposal Update
                </span>
              </div>
              <p className="text-amber-800">
                You requested changes on this proposal. The team has been notified with your note:
              </p>
              <div className="bg-white/80 border border-amber-200 rounded-lg p-3 text-slate-800 font-medium italic mt-2">
                "{proposal.client_feedback}"
              </div>
            </div>
          </div>
        )}

        {/* Project & Client Metadata Grid */}
        <div className="p-6 sm:p-10 border-b border-slate-100 bg-slate-50/50 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10">
          {/* Prepared For (Client) */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Prepared For
            </span>
            <div className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" />
              {proposal.client_name}
            </div>
            <div className="text-sm text-slate-600 font-medium">
              Project: <span className="text-slate-900 font-semibold">{proposal.project_title}</span>
            </div>
          </div>

          {/* Engagement Details */}
          <div className="space-y-1.5 sm:text-right">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Engagement Schedule
            </span>
            <div className="text-sm font-medium text-slate-700 flex sm:justify-end items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Timeline: {proposal.timeline || '4 Weeks'}</span>
            </div>
            <div className="text-xs text-slate-500">
              Payment Terms: Upon Proposal Approval
            </div>
          </div>
        </div>

        {/* Project Scope / Summary Section */}
        {proposal.summary && (
          <div className="p-6 sm:p-10 border-b border-slate-100 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-600" />
              Project Scope & Summary
            </h3>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50/70 p-4 rounded-xl border border-slate-200/60">
              {proposal.summary}
            </p>
          </div>
        )}

        {/* Itemized Deliverables Table */}
        <div className="p-6 sm:p-10 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Receipt className="w-4 h-4 text-indigo-600" />
              Itemized Deliverables & Investment Breakdown
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-2 w-12 text-center">#</th>
                  <th className="py-3 px-4">Deliverable Description</th>
                  <th className="py-3 px-4 text-right w-36">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {proposal.line_items && proposal.line_items.length > 0 ? (
                  proposal.line_items.map((item, index) => (
                    <tr key={index} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-2 text-center font-mono text-xs text-slate-400">
                        {index + 1}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        {item.description || 'Deliverable'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-slate-900">
                        {formatCurrency(Number(item.amount) || 0)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-slate-400 text-xs">
                      No itemized deliverables specified.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Total Calculation Breakdown */}
          <div className="flex justify-end pt-4">
            <div className="w-full sm:w-80 space-y-2.5 bg-slate-50 p-5 rounded-2xl border border-slate-200/80">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Subtotal</span>
                <span className="font-medium text-slate-800">
                  {formatCurrency(proposal.total_amount)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Taxes & Fees (0%)</span>
                <span className="font-medium text-slate-800">$0.00</span>
              </div>
              <div className="border-t border-slate-200 pt-2.5 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900">Total Investment</span>
                <span className="text-2xl font-extrabold text-indigo-600">
                  {formatCurrency(proposal.total_amount)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Client Approval & Negotiation Action Section */}
        <div className="p-6 sm:p-10 bg-gradient-to-b from-slate-50 to-indigo-50/30 border-t border-slate-200">
          {isApproved ? (
            /* Confirmation Badge State (Both buttons hidden) */
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-6 sm:p-8 text-center space-y-3 shadow-xs">
              <div className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md shadow-emerald-200 animate-in zoom-in-75 duration-300">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xl font-extrabold text-emerald-900">
                  Proposal Approved & Confirmed!
                </h4>
                <p className="text-sm text-emerald-700 max-w-md mx-auto">
                  Thank you! The proposal and terms for{' '}
                  <span className="font-semibold">{proposal.project_title}</span> have been accepted
                  and updated in Supabase.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Verified & Locked Status: Approved
              </div>
            </div>
          ) : (
            <div className="no-print space-y-4">
              {/* Primary Action Card: Approve or Request Changes */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
                <div className="space-y-1 text-center md:text-left">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200/80">
                    <Clock className="w-3.5 h-3.5" />
                    {hasRequestedChanges ? 'Changes In Negotiation' : 'Awaiting Client Decision'}
                  </div>
                  <h4 className="text-lg font-bold text-slate-900">
                    Ready to proceed with this proposal?
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-lg">
                    Approve to accept the current scope, deliverables, and timeline, or request
                    revisions to adjust details with the team.
                  </p>
                </div>

                {/* Primary & Secondary Action Buttons (Hidden once approved) */}
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
                  {/* Secondary Outline Button: Request Changes */}
                  <button
                    type="button"
                    onClick={() => setShowChangeRequestForm((prev) => !prev)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border-2 border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm sm:text-base transition-all active:scale-95 shadow-xs"
                  >
                    <MessageSquareQuote className="w-5 h-5 text-slate-500" />
                    <span>Request Changes</span>
                  </button>

                  {/* Primary Action: Approve Proposal */}
                  <button
                    type="button"
                    onClick={handleApprove}
                    disabled={approving}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-600/25 transition-all transform active:scale-95"
                  >
                    {approving ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Confirming Approval...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        <span>Approve Proposal</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Inline Request Changes Form Card */}
              {showChangeRequestForm && (
                <form
                  onSubmit={handleSubmitFeedback}
                  className="bg-white border-2 border-amber-200 rounded-2xl p-6 sm:p-7 shadow-md space-y-4 animate-in fade-in slide-in-from-top-3 duration-200"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                        <MessageSquareQuote className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          Request Proposal Adjustments
                        </h4>
                        <p className="text-xs text-slate-500">
                          Your request will update the proposal status to "Changes Requested" and notify the founder.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowChangeRequestForm(false)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Adjustment Details
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Tell us what you'd like adjusted in scope, timeline, or deliverables..."
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all text-slate-900 leading-relaxed"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowChangeRequestForm(false)}
                      className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingFeedback}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm shadow-md shadow-amber-600/20 transition-all active:scale-95"
                    >
                      {submittingFeedback ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Submitting Request...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Submit Change Request</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Invoice Footer Notes */}
        <div className="p-6 bg-slate-50 border-t border-slate-200 text-center text-xs text-slate-400 space-y-1">
          <p>Questions about this proposal? Contact your agency representative.</p>
          <p>© {new Date().getFullYear()} PropFlow • Generated & Managed with PropFlow</p>
        </div>
      </div>
    </div>
  );
}
