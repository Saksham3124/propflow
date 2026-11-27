import { NextRequest, NextResponse } from 'next/server';
import { getProposals, createProposal, updateProposal, getProposalById } from '@/lib/proposals';
import { CreateProposalInput, UpdateProposalInput, ProposalStatus } from '@/types/proposal';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Map of active SSE streams by sessionId
interface ActiveSession {
  controller: ReadableStreamDefaultController;
  created: number;
}
const activeSessions = new Map<string, ActiveSession>();

// Cleanup stale sessions after 1 hour
setInterval(() => {
  const now = Date.now();
  for (const [id, session] of activeSessions.entries()) {
    if (now - session.created > 3600 * 1000) {
      try {
        session.controller.close();
      } catch {}
      activeSessions.delete(id);
    }
  }
}, 60000);

const MCP_TOOLS = [
  {
    name: 'create_proposal',
    description:
      'Creates a new client proposal and invoice in PropFlow with itemized line items, timeline, and automatic total calculation. Returns the proposal id, edit URL, and client approval URL.',
    inputSchema: {
      type: 'object',
      properties: {
        client_name: {
          type: 'string',
          description: 'Name of the client or company (e.g. "Acme Corp")',
        },
        project_title: {
          type: 'string',
          description: 'Title of the project or engagement (e.g. "Brand Redesign & Web App")',
        },
        summary: {
          type: 'string',
          description: 'Overview of the project scope, deliverables, and objectives',
        },
        timeline: {
          type: 'string',
          description: 'Estimated project duration and milestones (e.g. "4 Weeks")',
        },
        line_items: {
          type: 'array',
          description: 'List of itemized deliverables with description and numeric amount',
          items: {
            type: 'object',
            properties: {
              description: { type: 'string', description: 'Deliverable description' },
              amount: { type: 'number', description: 'Cost/rate for this item in USD' },
            },
            required: ['description', 'amount'],
          },
        },
        status: {
          type: 'string',
          enum: ['Draft', 'Sent', 'Approved'],
          description: 'Initial proposal status (defaults to Draft)',
        },
      },
      required: ['client_name', 'project_title'],
    },
  },
  {
    name: 'list_proposals',
    description:
      'Retrieves all proposals stored in PropFlow, returning summary metrics including id, client_name, project_title, total_amount, and status.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'update_proposal',
    description:
      'Updates fields, line items, or status of an existing proposal by id.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the proposal to update',
        },
        client_name: { type: 'string', description: 'Updated client name' },
        project_title: { type: 'string', description: 'Updated project title' },
        summary: { type: 'string', description: 'Updated scope/summary' },
        timeline: { type: 'string', description: 'Updated timeline' },
        line_items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              description: { type: 'string' },
              amount: { type: 'number' },
            },
            required: ['description', 'amount'],
          },
          description: 'Updated line items (total will recalculate automatically)',
        },
        total_amount: { type: 'number', description: 'Explicit total amount override' },
        status: {
          type: 'string',
          enum: ['Draft', 'Sent', 'Approved'],
          description: 'Updated proposal status',
        },
      },
      required: ['id'],
    },
  },
];

function getBaseUrl(req: NextRequest): string {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || 'localhost:3000';
  const proto = req.headers.get('x-forwarded-proto') || 'http';
  return `${proto}://${host}`;
}

async function handleToolCall(name: string, args: any, baseUrl: string) {
  if (name === 'create_proposal') {
    if (!args.client_name || !args.project_title) {
      throw new Error('client_name and project_title are required.');
    }

    const input: CreateProposalInput = {
      client_name: String(args.client_name),
      project_title: String(args.project_title),
      summary: args.summary ? String(args.summary) : '',
      timeline: args.timeline ? String(args.timeline) : '',
      line_items: Array.isArray(args.line_items) ? args.line_items : [],
      status: (args.status && ['Draft', 'Sent', 'Approved'].includes(args.status)
        ? args.status
        : 'Draft') as ProposalStatus,
    };

    const proposal = await createProposal(input);

    const editUrl = `${baseUrl}/edit/${proposal.id}`;
    const clientUrl = `${baseUrl}/p/${proposal.id}`;

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              message: `Proposal "${proposal.project_title}" created for ${proposal.client_name}.`,
              id: proposal.id,
              total_amount: proposal.total_amount,
              status: proposal.status,
              edit_url: editUrl,
              client_url: clientUrl,
              proposal,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === 'list_proposals') {
    const proposals = await getProposals();
    const summarized = proposals.map((p) => ({
      id: p.id,
      client_name: p.client_name,
      project_title: p.project_title,
      total_amount: p.total_amount,
      status: p.status,
      created_at: p.created_at,
      edit_url: `${baseUrl}/edit/${p.id}`,
      client_url: `${baseUrl}/p/${p.id}`,
    }));

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              total_proposals: summarized.length,
              proposals: summarized,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === 'update_proposal') {
    if (!args.id) {
      throw new Error('Proposal id is required.');
    }

    const updates: UpdateProposalInput = {};
    if (args.client_name !== undefined) updates.client_name = String(args.client_name);
    if (args.project_title !== undefined) updates.project_title = String(args.project_title);
    if (args.summary !== undefined) updates.summary = String(args.summary);
    if (args.timeline !== undefined) updates.timeline = String(args.timeline);
    if (args.line_items !== undefined) updates.line_items = args.line_items;
    if (args.total_amount !== undefined) updates.total_amount = Number(args.total_amount);
    if (args.status !== undefined && ['Draft', 'Sent', 'Approved'].includes(args.status)) {
      updates.status = args.status as ProposalStatus;
    }

    const updated = await updateProposal(String(args.id), updates);
    if (!updated) {
      throw new Error(`Proposal with id ${args.id} not found.`);
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              message: `Proposal ${updated.id} updated successfully.`,
              id: updated.id,
              edit_url: `${baseUrl}/edit/${updated.id}`,
              client_url: `${baseUrl}/p/${updated.id}`,
              proposal: updated,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

async function processJsonRpcMessage(body: any, baseUrl: string) {
  const { id, method, params } = body;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: {
          tools: {
            listChanged: false,
          },
        },
        serverInfo: {
          name: 'propflow-mcp',
          version: '1.0.0',
        },
      },
    };
  }

  if (method === 'notifications/initialized') {
    return null; // No response needed for notification
  }

  if (method === 'ping') {
    return {
      jsonrpc: '2.0',
      id,
      result: {},
    };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        tools: MCP_TOOLS,
      },
    };
  }

  if (method === 'tools/call') {
    const { name, arguments: toolArgs } = params || {};
    try {
      const result = await handleToolCall(name, toolArgs || {}, baseUrl);
      return {
        jsonrpc: '2.0',
        id,
        result,
      };
    } catch (err: any) {
      return {
        jsonrpc: '2.0',
        id,
        error: {
          code: -32000,
          message: err.message || 'Error executing tool',
        },
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: {
      code: -32601,
      message: `Method not found: ${method}`,
    },
  };
}

// GET /api/mcp: SSE connection or service info
export async function GET(req: NextRequest) {
  const acceptHeader = req.headers.get('accept') || '';
  const baseUrl = getBaseUrl(req);

  // If client requests text/event-stream, establish SSE transport
  if (acceptHeader.includes('text/event-stream') || req.nextUrl.searchParams.has('sse')) {
    const sessionId = crypto.randomUUID();
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      start(controller) {
        activeSessions.set(sessionId, { controller, created: Date.now() });

        // Send endpoint event as per standard Model Context Protocol SSE specification
        const endpointData = `event: endpoint\ndata: ${baseUrl}/api/mcp?sessionId=${sessionId}\n\n`;
        controller.enqueue(encoder.encode(endpointData));

        // Keepalive comment ping every 25 seconds
        const interval = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(': ping\n\n'));
          } catch {
            clearInterval(interval);
            activeSessions.delete(sessionId);
          }
        }, 25000);

        req.signal.addEventListener('abort', () => {
          clearInterval(interval);
          activeSessions.delete(sessionId);
        });
      },
      cancel() {
        activeSessions.delete(sessionId);
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  // Regular GET returns MCP Server info and tools metadata
  return NextResponse.json({
    status: 'online',
    server: 'PropFlow MCP Server',
    version: '1.0.0',
    protocol: 'Model Context Protocol (MCP) 2024-11-05',
    transport: 'Streamable HTTP & SSE',
    sse_endpoint: `${baseUrl}/api/mcp?sse=true`,
    tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
    connect_claude_desktop: {
      mcpServers: {
        propflow: {
          url: `${baseUrl}/api/mcp`,
        },
      },
    },
  });
}

// POST /api/mcp: JSON-RPC message handling
export async function POST(req: NextRequest) {
  const baseUrl = getBaseUrl(req);
  let body: any;

  try {
    body = await req.json();
  } catch (err) {
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        error: { code: -32700, message: 'Parse error: Invalid JSON' },
      },
      { status: 400 }
    );
  }

  const sessionId = req.nextUrl.searchParams.get('sessionId');

  // Handle batch or single RPC
  if (Array.isArray(body)) {
    const responses = (
      await Promise.all(body.map((item) => processJsonRpcMessage(item, baseUrl)))
    ).filter(Boolean);
    return NextResponse.json(responses);
  }

  const response = await processJsonRpcMessage(body, baseUrl);

  // If there's an active SSE session and the response should be pushed down the stream
  if (sessionId && activeSessions.has(sessionId) && response) {
    const session = activeSessions.get(sessionId)!;
    const encoder = new TextEncoder();
    try {
      session.controller.enqueue(
        encoder.encode(`event: message\ndata: ${JSON.stringify(response)}\n\n`)
      );
    } catch {}
  }

  if (!response) {
    return new Response(null, { status: 204 });
  }

  return NextResponse.json(response, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

// OPTIONS for CORS preflight
export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
