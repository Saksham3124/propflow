'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Cpu, FileText, Plus, ExternalLink, Database } from 'lucide-react';
import { McpModal } from './McpModal';

export function Navbar() {
  const [showMcpModal, setShowMcpModal] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-sm shadow-indigo-200 group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
                Prop<span className="text-indigo-600 font-extrabold">Flow</span>
              </span>
            </Link>
            <span className="hidden sm:inline-block text-xs uppercase tracking-wider font-semibold text-slate-400 border-l border-slate-200 pl-3 ml-1">
              Client Proposal & Invoice Portal
            </span>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Connect Claude MCP Button */}
            <button
              onClick={() => setShowMcpModal(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border border-indigo-200/60 transition-all shadow-xs"
            >
              <Cpu className="w-4 h-4 text-indigo-600 animate-pulse" />
              <span>Connect Claude (MCP)</span>
              <span className="hidden md:inline-flex px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-indigo-200/70 text-indigo-800">
                Live
              </span>
            </button>

            {/* New Proposal Link */}
            <Link
              href="/edit/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-200 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>New Proposal</span>
            </Link>
          </div>
        </div>
      </header>

      <McpModal isOpen={showMcpModal} onClose={() => setShowMcpModal(false)} />
    </>
  );
}
