export interface LineItem {
  description: string;
  amount: number;
}

export type ProposalStatus = 'Draft' | 'Sent' | 'Approved' | 'Changes Requested';

export interface Proposal {
  id: string;
  client_name: string;
  project_title: string;
  summary: string | null;
  timeline: string | null;
  line_items: LineItem[];
  total_amount: number;
  status: ProposalStatus;
  client_feedback?: string | null;
  created_at: string;
}

export interface CreateProposalInput {
  client_name: string;
  project_title: string;
  summary?: string;
  timeline?: string;
  line_items?: LineItem[];
  status?: ProposalStatus;
  client_feedback?: string;
}

export interface UpdateProposalInput {
  client_name?: string;
  project_title?: string;
  summary?: string;
  timeline?: string;
  line_items?: LineItem[];
  total_amount?: number;
  status?: ProposalStatus;
  client_feedback?: string | null;
}
