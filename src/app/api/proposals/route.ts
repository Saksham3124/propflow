import { NextRequest, NextResponse } from 'next/server';
import { getProposals, createProposal } from '@/lib/proposals';
import { CreateProposalInput } from '@/types/proposal';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const proposals = await getProposals();
    return NextResponse.json({ proposals });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch proposals' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: CreateProposalInput = await req.json();
    if (!body.client_name || !body.project_title) {
      return NextResponse.json(
        { error: 'client_name and project_title are required.' },
        { status: 400 }
      );
    }

    const proposal = await createProposal(body);
    return NextResponse.json({ proposal }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to create proposal' },
      { status: 500 }
    );
  }
}
