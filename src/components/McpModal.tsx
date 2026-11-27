'use client';

import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Terminal, Cpu, ExternalLink, Sparkles, BookOpen } from 'lucide-react';

interface McpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function McpModal({ isOpen, onClose }: McpModalProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [origin, setOrigin] = useState('http://localhost:3000');
  const [activeTab, setActiveTab] = useState<'claude' | 'tools' | 'curl'>('claude');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  if (!isOpen) return null;

  const mcpUrl = `${origin}/api/mcp`;
  const sseUrl = `${origin}/api/mcp?sse=true`;

  const claudeDesktopConfig = JSON.stringify(
    {
      mcpServers: {
        propflow: {
          url: mcpUrl,
        },
      },
    },
    null,
    2
  );

  const curlTest = `curl -X POST ${mcpUrl} \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`;

  const copyToClipboard = (text: string, type: 'url' | 'config') => {
    navigator.clipboard.writeText(text);
    if (type === 'url') {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } else {
      setCopiedConfig(true);
      setTimeout(() => setCopiedConfig(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-gradient-to-r from-indigo-50/50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Model Context Protocol (MCP)</h2>
              <p className="text-sm text-slate-500">
                Connect Claude Desktop or any MCP client to create and manage proposals in natural language.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live MCP URL banner */}
        <div className="p-6 space-y-6">
          <div className="bg-slate-900 text-white p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 uppercase tracking-wider font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live MCP Endpoint
              </span>
              <span>HTTP & SSE Supported</span>
            </div>
            <div className="flex items-center justify-between gap-3 bg-slate-800/80 px-3.5 py-2.5 rounded-lg border border-slate-700/50">
              <code className="text-sm font-mono text-indigo-300 select-all truncate">{mcpUrl}</code>
              <button
                onClick={() => copyToClipboard(mcpUrl, 'url')}
                className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-xs font-medium transition-colors shrink-0"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy URL
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 gap-6 text-sm">
            <button
              onClick={() => setActiveTab('claude')}
              className={`pb-2.5 font-medium transition-colors border-b-2 -mb-px ${
                activeTab === 'claude'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Claude Desktop Config
            </button>
            <button
              onClick={() => setActiveTab('tools')}
              className={`pb-2.5 font-medium transition-colors border-b-2 -mb-px ${
                activeTab === 'tools'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Available Tools (3)
            </button>
            <button
              onClick={() => setActiveTab('curl')}
              className={`pb-2.5 font-medium transition-colors border-b-2 -mb-px ${
                activeTab === 'curl'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              cURL Test
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'claude' && (
            <div className="space-y-4 text-sm">
              <p className="text-slate-600">
                To connect Claude Desktop to PropFlow, paste this into your{' '}
                <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-xs font-mono">
                  claude_desktop_config.json
                </code>
                :
              </p>
              <div className="relative">
                <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs font-mono overflow-x-auto">
                  {claudeDesktopConfig}
                </pre>
                <button
                  onClick={() => copyToClipboard(claudeDesktopConfig, 'config')}
                  className="absolute top-3 right-3 p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md text-xs border border-slate-700 transition-colors flex items-center gap-1"
                >
                  {copiedConfig ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedConfig ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
                <span className="font-semibold text-slate-800">Claude Desktop Config Path:</span>
                <p>• macOS: ~/Library/Application Support/Claude/claude_desktop_config.json</p>
                <p>• Windows: %APPDATA%\Claude\claude_desktop_config.json</p>
              </div>
            </div>
          )}

          {activeTab === 'tools' && (
            <div className="space-y-3">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-indigo-600">create_proposal</span>
                  <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-medium">Tool</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Accepts <code className="text-slate-800">client_name</code>, <code className="text-slate-800">project_title</code>, <code className="text-slate-800">summary</code>, <code className="text-slate-800">timeline</code>, and <code className="text-slate-800">line_items</code>. Computes total and returns live edit and client approval links.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-indigo-600">list_proposals</span>
                  <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-medium">Tool</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Returns all proposals with their id, client name, project title, total amount, and status.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-indigo-600">update_proposal</span>
                  <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-medium">Tool</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Updates fields, line items, or status of an existing proposal by id.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'curl' && (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">
                Test the MCP endpoint directly with curl:
              </p>
              <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs font-mono overflow-x-auto whitespace-pre-wrap">
                {curlTest}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
