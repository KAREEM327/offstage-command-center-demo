import fs from 'fs';
import path from 'path';

const VAULT = process.env.OBSIDIAN_VAULT_PATH || `${process.env.HOME}/Documents/AIMLIGHT-Vault`;

export type VaultFolder = 'war-room/briefs' | 'war-room/decisions' | 'offstage/clients' | 'offstage/sops' | 'offstage/proposals' | 'world-money/research' | 'aimlight-brand/content' | '_inbox';

export function saveToVault(folder: VaultFolder, title: string, content: string): string {
  const dir = path.join(VAULT, folder);
  fs.mkdirSync(dir, { recursive: true });

  const date = new Date().toISOString().split('T')[0];
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50);
  const filename = `${date}-${slug}.md`;
  const filepath = path.join(dir, filename);

  const frontmatter = `---\ntitle: ${title}\ndate: ${new Date().toISOString()}\ntags: [aios]\n---\n\n`;
  fs.writeFileSync(filepath, frontmatter + content, 'utf-8');

  return filepath;
}

export function readVaultFile(filepath: string): string {
  return fs.readFileSync(filepath, 'utf-8');
}

export function listVaultFolder(folder: VaultFolder): string[] {
  const dir = path.join(VAULT, folder);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().reverse();
}
