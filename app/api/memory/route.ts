import { NextRequest, NextResponse } from 'next/server';
import { queryMemory } from '../../../lib/pinecone';

/** GET /api/memory?q=your+query — semantic search across vault */
export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q');
    if (!q) return NextResponse.json({ error: 'q param required' }, { status: 400 });
    const results = await queryMemory(q);
    return NextResponse.json({ results });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
