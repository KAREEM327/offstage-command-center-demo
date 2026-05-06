import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { queryMemory } from '../../../lib/pinecone';
import { config } from '../../../aios.config';

const SYSTEM_PROMPT = config.systemPrompt;

export async function POST(req: NextRequest) {
  try {
    const { messages, maxTokens } = await req.json();

    // Pull the last user message as the query for memory retrieval
    const lastUser = [...messages].reverse().find((m: { role: string; content: string }) => m.role === 'user');
    const queryText = lastUser ? String(lastUser.content).slice(0, 500) : '';

    // Query Pinecone for relevant past context — non-blocking on failure
    let memoryBlock = '';
    if (queryText) {
      try {
        const hits = await queryMemory(queryText, 3);
        const relevant = hits.filter(h => h.score >= 0.35 && h.metadata.text);
        if (relevant.length > 0) {
          const snippets = relevant.map(h => {
            const title = h.metadata.title || 'Untitled';
            const folder = h.metadata.folder || '';
            const text = String(h.metadata.text).slice(0, 300).replace(/\n+/g, ' ');
            return `• [${folder}] ${title}: ${text}`;
          }).join('\n');
          memoryBlock = `\n\n---\n\nRELEVANT MEMORY FROM VAULT (auto-retrieved — use if applicable, ignore if not):\n${snippets}\n\n---`;
        }
      } catch {
        // Memory retrieval is best-effort — never block the chat
      }
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'ANTHROPIC_API_KEY not set' }, { status: 500 });
    const client = new Anthropic({ apiKey });

    const response = await client.messages.create({
      model: config.model ?? 'claude-sonnet-4-5',
      max_tokens: typeof maxTokens === 'number' ? maxTokens : 1024,
      system: SYSTEM_PROMPT + memoryBlock,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';

    return NextResponse.json({ message: text });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Chat error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
