import { NextRequest, NextResponse } from 'next/server';
import { getProposalById, updateProposal, deleteProposal } from '@/lib/proposals';
import { UpdateProposalInput } from '@/types/proposal';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const proposal = await getProposalById(id);
    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
    }
    return NextResponse.json({ proposal });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch proposal' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const updates: UpdateProposalInput = await req.json();

    const updated = await updateProposal(id, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
    }

    return NextResponse.json({ proposal: updated });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to update proposal' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await deleteProposal(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete proposal' }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to delete proposal' },
      { status: 500 }
    );
  }
}
