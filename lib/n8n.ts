/** Shared n8n utilities */

export function verifyWebhookSecret(req: Request): boolean {
  const secret = process.env.N8N_WEBHOOK_SECRET;
  if (!secret) return true; // not configured — open (dev only)
  const auth = req.headers.get('authorization') || '';
  return auth === `Bearer ${secret}`;
}

export interface N8nWorkflow {
  id: string;
  name: string;
  active: boolean;
  updatedAt: string;
}

export async function fetchN8nWorkflows(): Promise<N8nWorkflow[] | null> {
  const base = process.env.N8N_BASE_URL;
  const key = process.env.N8N_API_KEY;
  if (!base || !key) return null;

  try {
    const res = await fetch(`${base.replace(/\/$/, '')}/api/v1/workflows`, {
      headers: { 'X-N8N-API-KEY': key },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = await res.json() as { data: N8nWorkflow[] };
    return data.data ?? null;
  } catch {
    return null;
  }
}
