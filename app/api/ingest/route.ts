import { NextRequest, NextResponse } from 'next/server';
import { spawnSync } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join, extname } from 'path';
import crypto from 'crypto';
import { saveToVault } from '../../../lib/vault';
import { upsertMemory } from '../../../lib/pinecone';

const PYTHON = '/opt/homebrew/bin/python3.11';

export async function POST(req: NextRequest) {
  let tmpPath: string | null = null;

  try {
    const form = await req.formData();
    const file = form.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Write upload to /tmp
    const ext = extname(file.name) || '.bin';
    const id = crypto.randomBytes(8).toString('hex');
    tmpPath = join(tmpdir(), `ingest-${id}${ext}`);
    const buffer = Buffer.from(await file.arrayBuffer());
    writeFileSync(tmpPath, buffer);

    // Run MarkItDown
    const result = spawnSync(PYTHON, ['-m', 'markitdown', tmpPath], {
      encoding: 'utf-8',
      timeout: 60_000,
      env: { ...process.env, PYTHONWARNINGS: 'ignore' },
    });

    if (result.error) throw result.error;
    if (result.status !== 0) {
      throw new Error(result.stderr || `MarkItDown exited with code ${result.status}`);
    }

    const markdown = result.stdout.trim();
    if (!markdown) {
      return NextResponse.json({ error: 'MarkItDown returned empty output' }, { status: 422 });
    }

    // Derive a clean title from the filename (no extension)
    const title = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');

    // Save to _inbox in Obsidian vault
    const filepath = saveToVault('_inbox', title, markdown);

    // Index in Pinecone
    const vecId = crypto.createHash('sha256').update(filepath).digest('hex').slice(0, 16);
    await upsertMemory({
      id: vecId,
      text: `${title}\n\n${markdown}`,
      metadata: {
        title,
        folder: '_inbox',
        filepath,
        source: file.name,
        date: new Date().toISOString(),
      },
    });

    return NextResponse.json({ markdown, filepath, title });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  } finally {
    if (tmpPath) {
      try { unlinkSync(tmpPath); } catch { /* already gone */ }
    }
  }
}
