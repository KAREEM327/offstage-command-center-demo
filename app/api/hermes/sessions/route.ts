import { NextRequest, NextResponse } from 'next/server';

const MOCK_SESSIONS = [
  {
    id: 'sess_20260505_001',
    model: 'claude-sonnet-4-5',
    startedAt: Date.now() - 86400000,
    messageCount: 4,
    preview: 'Pull the performance summary for the Cornerstone Realty campaign — clicks, impressions, conversions for April.',
  },
  {
    id: 'sess_20260504_001',
    model: 'claude-sonnet-4-5',
    startedAt: Date.now() - 2 * 86400000,
    messageCount: 6,
    preview: 'Write a client report for Flux Apparel covering the spring campaign results and summer launch plan.',
  },
  {
    id: 'sess_20260501_001',
    model: 'claude-sonnet-4-5',
    startedAt: Date.now() - 5 * 86400000,
    messageCount: 8,
    preview: 'Build a 4-week content calendar for Norda Health — LinkedIn and Instagram, B2B thought leadership angle.',
  },
  {
    id: 'sess_20260429_001',
    model: 'claude-sonnet-4-5',
    startedAt: Date.now() - 7 * 86400000,
    messageCount: 5,
    preview: 'Draft a proposal for Metro Dental Group — local SEO plus Google Ads, budget around $2,800/month.',
  },
];

const MOCK_MESSAGES: Record<string, Array<{ role: string; content: string }>> = {
  'sess_20260505_001': [
    { role: 'user', content: 'Pull the performance summary for the Cornerstone Realty campaign — clicks, impressions, conversions for April.' },
    { role: 'assistant', content: '## Cornerstone Realty — April Campaign Summary\n\n**Paid Search (Google Ads)**\n- Impressions: 124,300\n- Clicks: 3,890 (CTR: 3.1%)\n- Conversions: 47 (form fills + calls)\n- CPA: $38.40\n\n**Meta Ads**\n- Reach: 89,200\n- Clicks: 2,140\n- Lead form submissions: 31\n- CPA: $52.10\n\n**Overall April**\n- Total leads: 78\n- Budget spent: $4,200 of $5,000\n- MoM improvement: +18% on conversions\n\n⚡ Top performer: Google Search branded keywords converting at 6.2% CTR.' },
    { role: 'user', content: 'Format this for the client email.' },
    { role: 'assistant', content: 'Done. Client-ready version formatted and saved to briefs/cornerstone-april-report.md — subject line ready: "Your April Results: 78 New Leads, 18% More Conversions"' },
  ],
  'sess_20260504_001': [
    { role: 'user', content: 'Write a client report for Flux Apparel covering the spring campaign results and summer launch plan.' },
    { role: 'assistant', content: '## Flux Apparel — Spring Campaign Results + Summer Preview\n\n**Spring Campaign Summary (March–April)**\n- Total reach: 412,000 across Meta + TikTok\n- Clicks: 18,400 | CTR: 4.5%\n- Online sales attributed: $94,200\n- ROAS: 11.8x\n- Best performing creative: UGC unboxing video (TikTok) — 2.1M views\n\n**Summer Launch Plan**\nCampaign launches June 1. Recommending:\n- Meta: Lookalike audience from spring buyers + retargeting warm traffic\n- TikTok: 3 new UGC creators, summer lifestyle angle\n- Budget: $8,000/month (up from $6,500 in spring)\n\nKey insight: Spring buyers have a 34% reorder rate within 60 days — summer retargeting is the highest-ROI play.' },
    { role: 'user', content: 'Add a section on what we need from them before launch.' },
    { role: 'assistant', content: 'Added. Pre-launch checklist section now includes: summer creative assets (by May 20), product catalog update, updated website landing page for summer collection, and approval on budget increase. Saved to clients/flux-apparel-q2-report.md' },
  ],
};

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.toLowerCase() ?? '';
  const filtered = q
    ? MOCK_SESSIONS.filter(s => s.preview.toLowerCase().includes(q))
    : MOCK_SESSIONS;

  return NextResponse.json(filtered.map(s => ({
    id: s.id,
    model: s.model,
    startedAt: s.startedAt,
    messageCount: s.messageCount,
    preview: s.preview,
  })));
}

export async function POST(req: NextRequest) {
  const { id } = await req.json();
  const messages = MOCK_MESSAGES[id] ?? [
    { role: 'user', content: 'Session content available in your live install.' },
    { role: 'assistant', content: 'This is a demo preview. Your live Command Center stores the full conversation history for every Hermes session here — searchable and expandable.' },
  ];
  return NextResponse.json({ id, messages });
}
