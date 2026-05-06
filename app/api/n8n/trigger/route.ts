import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/n8n/trigger
 *
 * Fires an n8n webhook from the dashboard.
 * Body: { webhookUrl: string, payload?: Record<string, unknown> }
 *
 * Use this to trigger n8n workflows on demand (e.g. "Run Email Brief now").
 * The webhookUrl should be set as an env var, not passed from the client in prod.
 */
export async function POST(req: NextRequest) {
  try {
    const { workflow, payload = {} } = await req.json() as {
      workflow: string;
      payload?: Record<string, unknown>;
    };

    const urlMap: Record<string, string | undefined> = {
      'email-brief': process.env.N8N_WEBHOOK_EMAIL_BRIEF,
      'cinematic':   process.env.N8N_WEBHOOK_CINEMATIC,
    };

    const webhookUrl = urlMap[workflow];
    if (!webhookUrl) {
      return NextResponse.json(
        { error: `No webhook URL configured for workflow: ${workflow}. Set N8N_WEBHOOK_${workflow.toUpperCase().replace(/-/g, '_')} in .env.local` },
        { status: 404 }
      );
    }

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: 'aimlight-os', triggeredAt: new Date().toISOString(), ...payload }),
      signal: AbortSignal.timeout(10_000),
    });

    return NextResponse.json({ success: res.ok, status: res.status });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
