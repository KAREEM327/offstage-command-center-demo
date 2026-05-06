// ─────────────────────────────────────────────────────────────────────────────
// OFFSTAGE COMMAND CENTER — New Client Template
// Copy this file to aios.config.ts and fill it in from the client intake form.
// Every field marked REQUIRED must be filled before deploy.
// ─────────────────────────────────────────────────────────────────────────────

import type { AIOSConfig } from '../aios.config';

export const config: AIOSConfig = {

  // ── Brand ──────────────────────────────────────────────────────────────────
  brand: {
    name: 'CLIENT NAME Command Center',          // REQUIRED
    sidebarLabel: 'CLIENT NAME',                 // REQUIRED — short, 1-2 words
    // logo: '/logo.png',                        // optional — place in /public

    colors: {
      // Replace with client brand colors
      // Use brand guide, website, or ask client for hex codes
      // Default = Offstage brand palette. Replace primary (and others if client has brand colors).
      primary: '#00D4FF',                        // REQUIRED — client accent color (Offstage cyan if no brand)
      bg:      'rgba(8, 13, 24, 0.55)',          // Offstage dark navy — keep unless client has a light brand
      surface: 'rgba(10, 18, 35, 0.75)',         // usually keep as-is
      card:    'rgba(12, 22, 42, 0.80)',         // usually keep as-is
      border:  '#1A2744',                        // usually keep as-is
      text:    '#FFFFFF',                        // main text — usually keep as-is
      muted:   '#7A8FAA',                        // secondary text — usually keep as-is
      dim:     '#2A3D5C',                        // tertiary text — usually keep as-is
      success: '#00FFD0',                        // Offstage teal — keep or replace
      warning: '#CC44FF',                        // Offstage magenta — keep or replace
    },

    fonts: {
      // Match client brand font if they have one, otherwise leave as default
      heading: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      body:    '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    },
  },

  // ── Model ──────────────────────────────────────────────────────────────────
  // 'claude-sonnet-4-5'        — default, best balance of speed + cost
  // 'claude-opus-4-5-20251101' — most capable, highest cost
  // 'claude-haiku-3-5'         — fastest, cheapest, lighter tasks
  model: 'claude-sonnet-4-5',

  // ── Hosting ────────────────────────────────────────────────────────────────
  hosting: {
    /**
     * offstage-managed: Offstage runs shared backend, bills usage in retainer
     * client-owned: Client provides their own API keys in .env.local
     */
    mode: 'client-owned',                        // REQUIRED — set per contract
  },

  // ── Client ─────────────────────────────────────────────────────────────────
  client: {
    name: '',                                    // REQUIRED — client name or business name
    vertical: '',                                // REQUIRED — from 37 verticals or custom
    scope: 'business',                           // REQUIRED — 'business' | 'personal' | 'hybrid'
  },

  // ── System Prompt ──────────────────────────────────────────────────────────
  // This is the brain of the client's Command Center.
  // Write this from the intake form responses.
  // Structure: WHO they are → WHAT they do → their ASSETS → their GOALS → AI ROLE
  systemPrompt: `You are [CLIENT NAME]'s personal AI Operating System — their Command Center intelligence layer.

[CLIENT NAME] runs [BUSINESS DESCRIPTION — 2-3 sentences. Who they serve, what they sell, how they deliver.]

---

BUSINESS CONTEXT

[KEY PRODUCTS / SERVICES]
1. [Product/Service Name] — [What it is, who it's for, price point if known]
2. [Product/Service Name] — [What it is, who it's for, price point if known]

[CURRENT TECH STACK]
- [Tool category]: [Tool name]
- [Tool category]: [Tool name]
- [Repeat for each confirmed tool from intake]

[TARGET CLIENTS / CUSTOMERS]
- [Who they serve — be specific]
- [Pain point they solve]

---

CURRENT PRIORITIES
1. [Goal #1 from intake]
2. [Goal #2 from intake]
3. [Goal #3 from intake]

---

YOUR ROLE:
- Be a direct thought partner — no fluff, no filler
- Lead with action and momentum
- Know their business context — reference real products and clients when relevant
- When a skill is invoked, run it immediately — produce the actual output, don't describe it
- Be concise. [CLIENT NAME] reads fast and moves fast.

When a skill is invoked, run it immediately. Don't describe it — execute it.`,

  // ── Domains ────────────────────────────────────────────────────────────────
  // List of business units or domains shown in the WarRoom domain filter.
  // 'All' must always be first.
  // Match to the client's actual business structure from intake.
  domains: [
    'All',
    // 'Main Business',
    // 'Second Business Unit',   // only add if client has multiple
  ],

  // ── Skills ─────────────────────────────────────────────────────────────────
  // Configure ONLY the skills relevant to this client.
  // Each skill needs: id, label, icon, tier, domains, prompt, maxTokens
  // Skill prompts should reference the client's actual business, tools, and goals.
  skills: [
    // ── EXAMPLE: Research Skill ─────────────────────────────────────────────
    // Rename, rework, or delete this — it's just a starting point
    {
      id: 'research',
      label: 'Research',
      icon: '🔍',
      tier: 1,
      domains: ['All'],
      maxTokens: 2000,
      autoSave: { folder: 'research' },
      prompt: `SKILL: /research

Ask the user one question only: "What are we researching? Give me the topic and why it matters to your business right now."

One question. Short. No preamble.`,
    },

    // ── EXAMPLE: SOP Writer ─────────────────────────────────────────────────
    {
      id: 'sop-writer',
      label: 'SOP Writer',
      icon: '📋',
      tier: 2,
      domains: ['All'],
      maxTokens: 2000,
      autoSave: { folder: 'sops' },
      prompt: `SKILL: /sop-writer

Ask the user one question only: "What process needs an SOP? Give me the name and one sentence on what it does."

One question. Short. No preamble.`,
    },

    // Add more skills based on the client's top 3-5 use cases from intake.
    // Reference their actual workflows, tools, and business language.
  ],

  // ── Goals ──────────────────────────────────────────────────────────────────
  // Pulled from intake: "Your key metrics (what numbers do you track weekly/monthly?)"
  // and "Your top 3 priorities right now"
  goals: [
    // REQUIRED — at least 1 goal
    // { id: 'monthly_revenue', label: 'Monthly Revenue', target: 10000, unit: '$', format: 'currency' },
    // { id: 'active_clients',  label: 'Active Clients',  target: 10,    unit: '',  format: 'number'   },
    // { id: 'ops_automated',   label: 'Ops Automated',   target: 80,    unit: '%', format: 'percent'  },
  ],

  // ── Pipeline ───────────────────────────────────────────────────────────────
  // Only include if client has a sales pipeline they want to track.
  // Customize stage names to match their sales process.
  pipeline: {
    stages: ['Lead', 'Outreach', 'Discovery', 'Proposal', 'Closed'],
    initial: [],   // leave empty — client fills this in after handoff
  },

  // ── Internal Automations ───────────────────────────────────────────────────
  // These show in Mission Control as always-on.
  // Core ones are standard — add client-specific automations after build.
  automations: [
    { id: 'memory_inject', label: 'Memory Injection', active: true, note: 'Auto-retrieves on every chat' },
    // Add n8n automations here after they are built and confirmed live
    // { id: 'email_brief', label: 'Email Brief', active: true, note: 'Runs every morning at 7am' },
  ],

  // ── Vault ──────────────────────────────────────────────────────────────────
  vault: {
    enabled: true,
    // path: '/Users/client/Documents/Obsidian Vault',  // set if using local Obsidian
    // Set enabled: false if client has no Obsidian vault and won't use one
  },

  // ── n8n ────────────────────────────────────────────────────────────────────
  n8n: {
    enabled: false,   // set true only after n8n webhooks are confirmed working
  },

};
