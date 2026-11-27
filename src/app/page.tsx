'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  DollarSign,
  CheckCircle,
  Clock,
  Plus,
  ExternalLink,
  Edit3,
  Copy,
  Check,
  Cpu,
  Trash2,
  Search,
  Filter,
  ArrowUpRight,
  Sparkles,
  MessageSquareQuote,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { StatusBadge } from '@/components/StatusBadge';
import { McpModal } from '@/components/McpModal';
import { Proposal, ProposalStatus } from '@/types/proposal';

export default function DashboardPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProposalStatus>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showMcpModal, setShowMcpModal] = useState(false);
  const [origin, setOrigin] = useState('');
  const [copiedBannerUrl, setCopiedBannerUrl] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
    fetchProposals();
  }, []);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/proposals');
      const data = await res.json();
      if (data.proposals) {
        setProposals(data.proposals);
      }
    } catch (err) {
      console.error('Error fetching proposals:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this proposal?')) return;

    try {
      const res = await fetch(`/api/proposals/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProposals((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (err) {
      console.error('Error deleting proposal:', err);
    }
  };

  const copyClientLink = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const link = `${origin || window.location.origin}/p/${id}`;
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyMcpUrl = () => {
    const url = `${origin || window.location.origin}/api/mcp`;
    navigator.clipboard.writeText(url);
    setCopiedBannerUrl(true);
    setTimeout(() => setCopiedBannerUrl(false), 2000);
  };

  // Metrics calculations
  const totalProposalsCount = proposals.length;
  const approvedProposals = proposals.filter((p) => p.status === 'Approved');
  const pendingProposals = proposals.filter(
    (p) => p.status === 'Draft' || p.status === 'Sent' || p.status === 'Changes Requested'
  );
  const changesRequestedCount = proposals.filter(
    (p) => p.status === 'Changes Requested'
  ).length;

  const pendingValue = pendingProposals.reduce((sum, p) => sum + (Number(p.total_amount) || 0), 0);
  const approvedValue = approvedProposals.reduce((sum, p) => sum + (Number(p.total_amount) || 0), 0);

  // Filtered proposals
  const filteredProposals = proposals.filter((p) => {
    const matchesSearch =
      p.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.project_title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* MCP Live Integration Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 shadow-xl border border-indigo-900/40">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                <span>Remote MCP Server Active</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Automate Proposals with Claude & Model Context Protocol
              </h2>
              <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                Connect your Claude Desktop client to <code className="text-indigo-300 font-mono text-xs bg-indigo-950/60 px-1.5 py-0.5 rounded">/api/mcp</code>. Claude can create, list, and modify client proposals directly through conversation.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={copyMcpUrl}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white text-xs sm:text-sm font-medium border border-slate-700 shadow-sm transition-all"
              >
                {copiedBannerUrl ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Copied MCP URL</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-400" />
                    <span>Copy Live MCP URL</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setShowMcpModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-md shadow-indigo-600/30 transition-all"
              >
                <span>How to Connect</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Total Proposals */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Total Proposals</span>
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {totalProposalsCount}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                ({approvedProposals.length} approved, {pendingProposals.length} pending)
              </span>
            </div>
          </div>

          {/* Pending Value */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Pending Value</span>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-amber-600 tracking-tight">
                {formatCurrency(pendingValue)}
              </span>
              <span className="text-xs text-amber-700/80 font-medium">
                across {pendingProposals.length} proposals {changesRequestedCount > 0 ? `(${changesRequestedCount} in revision)` : ''}
              </span>
            </div>
          </div>

          {/* Approved Value */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Approved Value</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-emerald-600 tracking-tight">
                {formatCurrency(approvedValue)}
              </span>
              <span className="text-xs text-emerald-700/80 font-medium">
                closed & confirmed
              </span>
            </div>
          </div>
        </div>

        {/* Proposals Table Section */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {/* Controls: Search & Filter */}
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-bold text-slate-900">All Client Proposals</h3>
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">
                {filteredProposals.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search client or project..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-600 overflow-x-auto max-w-full">
                {(['All', 'Draft', 'Sent', 'Changes Requested', 'Approved'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1 rounded-lg transition-all whitespace-nowrap ${
                      statusFilter === status
                        ? 'bg-white text-slate-900 font-semibold shadow-xs'
                        : 'hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Proposals List / Table */}
          {loading ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              Loading proposals...
            </div>
          ) : filteredProposals.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <h4 className="text-base font-semibold text-slate-800">No proposals found</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchQuery || statusFilter !== 'All'
                  ? 'Try adjusting your search criteria or filter to see more proposals.'
                  : 'Get started by creating your first client proposal or generate one via Claude MCP.'}
              </p>
              <Link
                href="/edit/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 mt-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Proposal
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/75 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Client & Project</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Timeline</th>
                    <th className="py-3.5 px-4">Total Amount</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredProposals.map((proposal) => (
                    <tr
                      key={proposal.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      {/* Client & Project */}
                      <td className="py-4 px-6">
                        <Link
                          href={`/edit/${proposal.id}`}
                          className="block hover:underline"
                        >
                          <div className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {proposal.client_name}
                          </div>
                          <div className="text-xs text-slate-500 truncate max-w-xs sm:max-w-md">
                            {proposal.project_title}
                          </div>
                          {proposal.client_feedback && (
                            <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md max-w-fit">
                              <MessageSquareQuote className="w-3 h-3 text-amber-600 shrink-0" />
                              <span className="truncate max-w-[240px]">
                                Note: {proposal.client_feedback}
                              </span>
                            </div>
                          )}
                        </Link>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <StatusBadge status={proposal.status} />
                      </td>

                      {/* Timeline */}
                      <td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {proposal.timeline || 'Flexible'}
                      </td>

                      {/* Total Amount */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-bold text-slate-900">
                          {formatCurrency(proposal.total_amount)}
                        </span>
                        <span className="text-[11px] text-slate-400 block">
                          {proposal.line_items?.length || 0} items
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(proposal.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Copy Client Link */}
                          <button
                            onClick={(e) => copyClientLink(proposal.id, e)}
                            title="Copy Client Proposal Link"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                          >
                            {copiedId === proposal.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-700 font-semibold">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-slate-500" />
                                <span>Client Link</span>
                              </>
                            )}
                          </button>

                          {/* Client Portal Preview */}
                          <Link
                            href={`/p/${proposal.id}`}
                            target="_blank"
                            title="Open Client Portal in new tab"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>

                          {/* Edit Button */}
                          <Link
                            href={`/edit/${proposal.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </Link>

                          {/* Delete */}
                          <button
                            onClick={(e) => handleDelete(proposal.id, e)}
                            title="Delete Proposal"
                            className="p-1.5 rounded-lg text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} PropFlow — Client Proposal & Invoice Portal</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Powered by Next.js & Supabase PostgreSQL</span>
            <span>•</span>
            <button
              onClick={() => setShowMcpModal(true)}
              className="text-indigo-600 hover:underline font-medium"
            >
              Model Context Protocol (MCP) Docs
            </button>
          </div>
        </div>
      </footer>

      <McpModal isOpen={showMcpModal} onClose={() => setShowMcpModal(false)} />
    </div>
  );
}
