import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { verifyWebhookSecret } from '../../../../lib/n8n';
import { saveToVault } from '../../../../lib/vault';
import { upsertMemory } from '../../../../lib/pinecone';

/**
 * POST /api/n8n/brief
 *
 * Called by n8n Email Intelligence Brief workflow after it runs.
 * Body: { content: string, subject?: string, date?: string }
 * Auth: Authorization: Bearer <N8N_WEBHOOK_SECRET>
 *
 * n8n HTTP Request node config:
 *   Method: POST
 *   URL: https://your-dashboard.vercel.app/api/n8n/brief  (or localhost:3000 for local)
 *   Authentication: Header Auth → Authorization: Bearer {{$env.WEBHOOK_SECRET}}
 *   Body (JSON): { "content": "{{ $json.briefContent }}", "subject": "{{ $json.subject }}" }
 */
export async function POST(req: NextRequest) {
  if (!verifyWebhookSecret(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json() as { content?: string; subject?: string; date?: string };
    const content = body.content?.trim();
    if (!content) {
      return NextResponse.json({ error: 'content is required' }, { status: 400 });
    }

    const date = body.date
      ? new Date(body.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      : new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    const title = body.subject || `Email Intelligence Brief — ${date}`;

    const filepath = saveToVault('war-room/briefs', title, content);
    const id = crypto.createHash('sha256').update(filepath).digest('hex').slice(0, 16);
    await upsertMemory({
      id,
      text: `${title}\n\n${content}`,
      metadata: { title, folder: 'war-room/briefs', filepath, source: 'n8n', date: new Date().toISOString() },
    });

    return NextResponse.json({ success: true, filepath, title });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
