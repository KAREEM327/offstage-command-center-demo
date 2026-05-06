import { NextRequest, NextResponse } from 'next/server';
import { saveToVault, listVaultFolder, VaultFolder } from '../../../lib/vault';
import { upsertMemory } from '../../../lib/pinecone';
import crypto from 'crypto';

/** POST /api/vault — save content to vault + index in Pinecone */
export async function POST(req: NextRequest) {
  try {
    const { folder, title, content } = await req.json() as {
      folder: VaultFolder;
      title: string;
      content: string;
    };

    if (!folder || !title || !content) {
      return NextResponse.json({ error: 'folder, title, and content are required' }, { status: 400 });
    }

    // Write to Obsidian vault
    const filepath = saveToVault(folder, title, content);

    // Index in Pinecone
    const id = crypto.createHash('sha256').update(filepath).digest('hex').slice(0, 16);
    await upsertMemory({
      id,
      text: `${title}\n\n${content}`,
      metadata: {
        title,
        folder,
        filepath,
        date: new Date().toISOString(),
      },
    });

    return NextResponse.json({ success: true, filepath });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

/** GET /api/vault?folder=war-room/briefs — list files in a folder */
export async function GET(req: NextRequest) {
  try {
    const folder = req.nextUrl.searchParams.get('folder') as VaultFolder;
    if (!folder) return NextResponse.json({ error: 'folder param required' }, { status: 400 });
    const files = listVaultFolder(folder);
    return NextResponse.json({ files });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
