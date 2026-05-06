import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({
    output: 'Demo mode — live Hermes task execution is disabled in this preview. In your live install, tasks run here and output saves directly to your knowledge vault.',
    exitCode: 0,
  });
}

export async function GET() {
  return NextResponse.json({ installed: true, bin: '/demo/hermes', demo: true });
}
