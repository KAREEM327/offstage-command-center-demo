import { Pinecone } from '@pinecone-database/pinecone';

const INDEX_NAME = 'aimlight-memory';

let pc: Pinecone | null = null;

function getClient(): Pinecone {
  if (!pc) {
    pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
  }
  return pc;
}

/** Real embeddings via OpenRouter → openai/text-embedding-3-small (1536 dims) */
async function getEmbedding(text: string): Promise<number[]> {
  const res = await fetch('https://openrouter.ai/api/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'openai/text-embedding-3-small',
      input: text.slice(0, 8000),
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Embedding failed: ${err}`);
  }

  const data = await res.json() as { data: Array<{ embedding: number[] }> };
  return data.data[0].embedding;
}

export async function ensureIndex(): Promise<void> {
  const client = getClient();
  const existing = await client.listIndexes();
  const names = existing.indexes?.map(i => i.name) || [];
  if (!names.includes(INDEX_NAME)) {
    await client.createIndex({
      name: INDEX_NAME,
      dimension: 1536,
      metric: 'cosine',
      spec: { serverless: { cloud: 'aws', region: 'us-east-1' } },
    });
  }
}

export async function upsertMemory(params: {
  id: string;
  text: string;
  metadata: Record<string, string>;
}): Promise<void> {
  await ensureIndex();
  const client = getClient();
  const index = client.index(INDEX_NAME);
  const values = await getEmbedding(params.text);
  await index.upsert({ records: [{ id: params.id, values, metadata: { ...params.metadata, text: params.text.slice(0, 1000) } }] });
}

export async function queryMemory(query: string, topK = 5): Promise<Array<{ id: string; score: number; metadata: Record<string, string> }>> {
  await ensureIndex();
  const client = getClient();
  const index = client.index(INDEX_NAME);
  const values = await getEmbedding(query);
  const results = await index.query({ vector: values, topK, includeMetadata: true });
  return (results.matches || []).map(m => ({
    id: m.id,
    score: m.score || 0,
    metadata: (m.metadata || {}) as Record<string, string>,
  }));
}
