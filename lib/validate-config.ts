// ─────────────────────────────────────────────────────────────────────────────
// Config Validator — run before any client deploy
// Usage: npx ts-node lib/validate-config.ts
// Exits 0 on pass, 1 on failure.
// ─────────────────────────────────────────────────────────────────────────────

import { config } from '../aios.config';

type Result = { pass: boolean; message: string };

const checks: Array<{ label: string; run: () => Result }> = [

  // ── Brand ──────────────────────────────────────────────────────────────────
  {
    label: 'brand.name is set',
    run: () => ({
      pass: !!config.brand.name?.trim(),
      message: 'brand.name is empty — set the product name',
    }),
  },
  {
    label: 'brand.sidebarLabel is set',
    run: () => ({
      pass: !!config.brand.sidebarLabel?.trim(),
      message: 'brand.sidebarLabel is empty',
    }),
  },
  {
    label: 'brand.colors.primary is a hex color',
    run: () => ({
      pass: /^#[0-9A-Fa-f]{3,6}$/.test(config.brand.colors.primary),
      message: `brand.colors.primary "${config.brand.colors.primary}" doesn't look like a hex color`,
    }),
  },
  {
    label: 'No "AIMLIGHT" in brand.name (client install)',
    run: () => {
      const isAimlight = config.client.name.toUpperCase() === 'AIMLIGHT';
      // Skip this check for the AIMLIGHT install itself
      if (isAimlight) return { pass: true, message: '' };
      return {
        pass: !config.brand.name.toUpperCase().includes('AIMLIGHT'),
        message: 'brand.name still contains "AIMLIGHT" — update for this client',
      };
    },
  },

  // ── Client ─────────────────────────────────────────────────────────────────
  {
    label: 'client.name is set',
    run: () => ({
      pass: !!config.client.name?.trim(),
      message: 'client.name is empty',
    }),
  },
  {
    label: 'client.vertical is set',
    run: () => ({
      pass: !!config.client.vertical?.trim(),
      message: 'client.vertical is empty — pick from the 37 verticals or set a custom string',
    }),
  },
  {
    label: 'client.scope is valid',
    run: () => ({
      pass: ['business', 'personal', 'hybrid'].includes(config.client.scope),
      message: `client.scope "${config.client.scope}" is invalid — must be 'business', 'personal', or 'hybrid'`,
    }),
  },

  // ── System Prompt ──────────────────────────────────────────────────────────
  {
    label: 'systemPrompt is set',
    run: () => ({
      pass: !!config.systemPrompt?.trim(),
      message: 'systemPrompt is empty — write the client system prompt before deploying',
    }),
  },
  {
    label: 'systemPrompt is not the example template',
    run: () => ({
      pass: !config.systemPrompt.includes('[CLIENT NAME]'),
      message: 'systemPrompt still contains template placeholders like [CLIENT NAME] — fill them in',
    }),
  },
  {
    label: 'systemPrompt is substantial (>200 chars)',
    run: () => ({
      pass: config.systemPrompt.length > 200,
      message: `systemPrompt is only ${config.systemPrompt.length} chars — likely too short to be useful`,
    }),
  },

  // ── Domains ────────────────────────────────────────────────────────────────
  {
    label: 'domains starts with "All"',
    run: () => ({
      pass: config.domains[0] === 'All',
      message: 'First entry in domains must be "All"',
    }),
  },
  {
    label: 'At least one domain beyond "All"',
    run: () => ({
      pass: config.domains.length >= 2,
      message: 'Add at least one domain beyond "All" — e.g. the client\'s business name',
    }),
  },

  // ── Skills ─────────────────────────────────────────────────────────────────
  {
    label: 'At least one skill configured',
    run: () => ({
      pass: config.skills.length >= 1,
      message: 'No skills configured — add at least one skill',
    }),
  },
  {
    label: 'All skills have a non-empty prompt',
    run: () => {
      const empty = config.skills.filter(s => !s.prompt?.trim());
      return {
        pass: empty.length === 0,
        message: `Skills with empty prompts: ${empty.map(s => s.id).join(', ')}`,
      };
    },
  },
  {
    label: 'All skills have a non-empty id',
    run: () => {
      const empty = config.skills.filter(s => !s.id?.trim());
      return {
        pass: empty.length === 0,
        message: 'One or more skills have empty id fields',
      };
    },
  },
  {
    label: 'No duplicate skill IDs',
    run: () => {
      const ids = config.skills.map(s => s.id);
      const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
      return {
        pass: dupes.length === 0,
        message: `Duplicate skill IDs: ${[...new Set(dupes)].join(', ')}`,
      };
    },
  },
  {
    label: 'All skills include "All" in domains',
    run: () => {
      const missing = config.skills.filter(s => !s.domains.includes('All'));
      return {
        pass: missing.length === 0,
        message: `Skills missing "All" in domains: ${missing.map(s => s.id).join(', ')}`,
      };
    },
  },

  // ── Goals ──────────────────────────────────────────────────────────────────
  {
    label: 'At least one goal configured',
    run: () => ({
      pass: config.goals.length >= 1,
      message: 'No goals configured — add at least one goal in Mission Control',
    }),
  },
  {
    label: 'No duplicate goal IDs',
    run: () => {
      const ids = config.goals.map(g => g.id);
      const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
      return {
        pass: dupes.length === 0,
        message: `Duplicate goal IDs: ${[...new Set(dupes)].join(', ')}`,
      };
    },
  },
  {
    label: 'All goal targets are positive numbers',
    run: () => {
      const bad = config.goals.filter(g => typeof g.target !== 'number' || g.target <= 0);
      return {
        pass: bad.length === 0,
        message: `Goals with invalid targets: ${bad.map(g => g.id).join(', ')}`,
      };
    },
  },

  // ── Hosting ────────────────────────────────────────────────────────────────
  {
    label: 'hosting.mode is valid',
    run: () => ({
      pass: ['offstage-managed', 'client-owned'].includes(config.hosting.mode),
      message: `hosting.mode "${config.hosting.mode}" is invalid — must be 'offstage-managed' or 'client-owned'`,
    }),
  },

  // ── War Room ───────────────────────────────────────────────────────────────
  {
    label: 'warRoom.storageKeyPrefix is set (no collisions)',
    run: () => ({
      pass: !!config.warRoom?.storageKeyPrefix?.trim(),
      message: 'warRoom.storageKeyPrefix not set — add a short slug (e.g. "acme") to avoid localStorage collisions',
    }),
  },

];

// ── Runner ────────────────────────────────────────────────────────────────────

function run() {
  console.log('\n🔍 Offstage Command Center — Config Validation\n');
  console.log(`   Client: ${config.client.name}`);
  console.log(`   Vertical: ${config.client.vertical}`);
  console.log(`   Hosting: ${config.hosting.mode}\n`);
  console.log('─'.repeat(55));

  let passed = 0;
  let failed = 0;
  const failures: string[] = [];

  for (const check of checks) {
    const result = check.run();
    if (result.pass) {
      console.log(`   ✅  ${check.label}`);
      passed++;
    } else {
      console.log(`   ❌  ${check.label}`);
      console.log(`       → ${result.message}`);
      failed++;
      failures.push(result.message);
    }
  }

  console.log('─'.repeat(55));
  console.log(`\n   ${passed} passed  /  ${failed} failed\n`);

  if (failed > 0) {
    console.log('❌  Config is NOT ready to deploy. Fix the issues above.\n');
    process.exit(1);
  } else {
    console.log('✅  Config is valid. Safe to deploy.\n');
    process.exit(0);
  }
}

run();
