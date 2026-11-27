export interface LineItem {
  description: string;
  amount: number;
}

export type ProposalStatus = 'Draft' | 'Sent' | 'Approved';

export interface Proposal {
  id: string;
  client_name: string;
  project_title: string;
  summary: string | null;
  timeline: string | null;
  line_items: LineItem[];
  total_amount: number;
  status: ProposalStatus;
  created_at: string;
}

export interface CreateProposalInput {
  client_name: string;
  project_title: string;
  summary?: string;
  timeline?: string;
  line_items?: LineItem[];
  status?: ProposalStatus;
}

export interface UpdateProposalInput {
  client_name?: string;
  project_title?: string;
  summary?: string;
  timeline?: string;
  line_items?: LineItem[];
  total_amount?: number;
  status?: ProposalStatus;
}
