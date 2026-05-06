import { NextResponse } from 'next/server';

const MOCK_JOBS = [
  {
    id: 'job_001',
    name: 'Morning Campaign Report',
    prompt: 'Pull performance metrics for all active campaigns and write a summary report to the client briefs folder.',
    schedule: '0 8 * * 1-5',
    enabled: true,
    created_at: Date.now() - 7 * 86400000,
    last_run: Date.now() - 86400000,
    next_run: Date.now() + 3600000,
    workdir: '/vault/briefs',
  },
  {
    id: 'job_002',
    name: 'Weekly Client Digest',
    prompt: 'Generate a weekly digest for each active client: deliverables completed, what is next, any blockers.',
    schedule: '0 9 * * 1',
    enabled: true,
    created_at: Date.now() - 14 * 86400000,
    last_run: Date.now() - 7 * 86400000,
    next_run: Date.now() + 5 * 86400000,
    workdir: '/vault/clients',
  },
  {
    id: 'job_003',
    name: 'Ad Spend Alert',
    prompt: 'Check if any campaign is within 10% of its monthly budget cap and flag it in the war room.',
    schedule: '0 12 * * *',
    enabled: false,
    created_at: Date.now() - 3 * 86400000,
    last_run: null,
    next_run: null,
    workdir: '/vault/campaigns',
  },
];

export async function GET() {
  return NextResponse.json(MOCK_JOBS);
}

export async function POST() {
  return NextResponse.json(
    { error: 'Demo mode — job creation disabled. Book a call to get your live install.' },
    { status: 403 }
  );
}

export async function PATCH() {
  return NextResponse.json({ error: 'Demo mode — updates disabled.' }, { status: 403 });
}

export async function DELETE() {
  return NextResponse.json({ error: 'Demo mode — deletion disabled.' }, { status: 403 });
}
