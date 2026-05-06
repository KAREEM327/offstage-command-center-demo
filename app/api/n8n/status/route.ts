import { NextResponse } from 'next/server';
import { fetchN8nWorkflows } from '../../../../lib/n8n';

// Fallback status when n8n isn't configured/reachable
const STATIC_STATUS = [
  { id: 'email_brief',   name: 'Email Intelligence Brief', active: true,  note: 'n8n · Runs 6am daily' },
  { id: 'cinematic',     name: 'Cinematic Sites Agent',    active: true,  note: '4-skill Claude pipeline' },
  { id: 'ghl_sync',      name: 'GHL Contact Sync',         active: false, note: 'Not connected yet' },
];

/**
 * GET /api/n8n/status
 *
 * Returns live workflow status from n8n if N8N_BASE_URL + N8N_API_KEY are set.
 * Falls back to static list so Mission Control always renders.
 */
export async function GET() {
  const live = await fetchN8nWorkflows();

  if (live) {
    const workflows = live.map(w => ({
      id: w.id,
      name: w.name,
      active: w.active,
      updatedAt: w.updatedAt,
      note: w.active ? 'live' : 'inactive',
      source: 'n8n',
    }));
    return NextResponse.json({ connected: true, workflows });
  }

  // n8n not reachable or not configured — return static fallback
  return NextResponse.json({ connected: false, workflows: STATIC_STATUS });
}
