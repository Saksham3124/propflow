'use client';

import React from 'react';
import { ProposalStatus } from '@/types/proposal';
import { CheckCircle2, Clock, MessageSquareQuote, Send, FileEdit } from 'lucide-react';

interface StatusBadgeProps {
  status: ProposalStatus;
  size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3.5 py-1.5 text-sm font-medium',
  }[size];

  if (status === 'Approved') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-medium ${sizeClasses}`}
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        Approved
      </span>
    );
  }

  if (status === 'Changes Requested') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300/80 font-medium ${sizeClasses}`}
      >
        <MessageSquareQuote className="w-3.5 h-3.5 text-amber-600" />
        Changes Requested
      </span>
    );
  }

  if (status === 'Sent') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 font-medium ${sizeClasses}`}
      >
        <Send className="w-3.5 h-3.5 text-blue-600" />
        Sent
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200/80 font-medium ${sizeClasses}`}
    >
      <Clock className="w-3.5 h-3.5 text-slate-500" />
      Draft
    </span>
  );
}
