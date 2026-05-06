import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { verifyWebhookSecret } from '../../../../lib/n8n';
import { saveToVault } from '../../../../lib/vault';
import { upsertMemory } from '../../../../lib/pinecone';

/**
 * POST /api/n8n/client
 *
 * Called by n8n or GHL when a new client/lead comes in.
 * Body: { name: string, email?: string, service: string, value?: number, notes?: string, source?: string }
 * Auth: Authorization: Bearer <N8N_WEBHOOK_SECRET>
 *
 * n8n HTTP Request node config:
 *   Method: POST
 *   URL: https://your-dashboard.vercel.app/api/n8n/client
 *   Authentication: Header Auth → Authorization: Bearer {{$env.WEBHOOK_SECRET}}
 *   Body (JSON): {
 *     "name": "{{ $json.contactName }}",
 *     "email": "{{ $json.email }}",
 *     "service": "{{ $json.service }}",
 *     "value": {{ $json.dealValue }},
 *     "source": "GHL",
 *     "notes": "{{ $json.notes }}"
 *   }
 */
export async function POST(req: NextRequest) {
  if (!verifyWebhookSecret(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json() as {
      name?: string;
      email?: string;
      service?: string;
      value?: number;
      notes?: string;
      source?: string;
    };

    const name = body.name?.trim();
    if (!name) {
      return NextResponse.json({ error: 'name is required' }, { status: 400 });
    }

    const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const title = `${name} — ${body.service || 'Client'}`;

    const content = [
      `# ${title}`,
      `**Added:** ${date}`,
      body.email ? `**Email:** ${body.email}` : null,
      body.service ? `**Service:** ${body.service}` : null,
      body.value ? `**Deal Value:** $${body.value.toLocaleString()}` : null,
      body.source ? `**Source:** ${body.source}` : null,
      body.notes ? `\n## Notes\n${body.notes}` : null,
    ].filter(Boolean).join('\n');

    const filepath = saveToVault('offstage/clients', title, content);
    const id = crypto.createHash('sha256').update(filepath).digest('hex').slice(0, 16);
    await upsertMemory({
      id,
      text: `${title}\n\n${content}`,
      metadata: {
        title,
        folder: 'offstage/clients',
        filepath,
        source: body.source || 'n8n',
        date: new Date().toISOString(),
      },
    });

    return NextResponse.json({ success: true, filepath, title });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
