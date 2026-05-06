// ─────────────────────────────────────────────────────────────────────────────
// OFFSTAGE COMMAND CENTER — Demo Config
// Fictional client: Apex Creative — NYC digital marketing agency
// This is a live demo instance. All AI features are functional.
// ─────────────────────────────────────────────────────────────────────────────

export interface ColorTokens {
  bg: string; surface: string; card: string; border: string;
  primary: string; text: string; muted: string; dim: string;
  success: string; warning: string;
}
export interface BrandConfig {
  name: string; sidebarLabel: string; logo?: string;
  colors: ColorTokens; fonts: { heading: string; body: string };
}
export interface HostingConfig { mode: 'offstage-managed' | 'client-owned' }
export interface ClientConfig { name: string; vertical: string; scope: 'business' | 'personal' | 'hybrid' }
export interface SkillDefinition {
  id: string; label: string; icon: string; tier: 0 | 1 | 2 | 3 | 4;
  domains: string[]; prompt: string; maxTokens: number;
  autoSave?: { folder: string }; meta?: boolean;
}
export interface GoalDefinition {
  id: string; label: string; target: number; unit: string;
  format: 'currency' | 'number' | 'percent';
}
export interface PipelineItem { id: number; name: string; service: string; stage: string; value: number }
export interface AutomationItem { id: string; label: string; active: boolean; note: string }
export interface VaultConfig { path?: string; enabled: boolean }
export interface AIOSConfig {
  brand: BrandConfig; hosting: HostingConfig; client: ClientConfig;
  systemPrompt: string; model?: string; domains: string[];
  skills: SkillDefinition[]; goals: GoalDefinition[];
  pipeline?: { stages: string[]; initial: PipelineItem[] };
  automations?: AutomationItem[]; vault: VaultConfig; n8n?: { enabled: boolean };
  warRoom?: {
    briefPrompt?: string;
    defaultTodos?: Array<{ id: number; text: string; done: boolean }>;
    storageKeyPrefix?: string;
  };
}

const today = () =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

export const config: AIOSConfig = {

  brand: {
    name: 'Apex Creative OS',
    sidebarLabel: 'APEX',
    colors: {
      bg:      'rgba(8, 13, 24, 0.55)',
      surface: 'rgba(10, 18, 35, 0.75)',
      card:    'rgba(12, 22, 42, 0.80)',
      border:  '#1A2744',
      primary: '#00D4FF',
      text:    '#FFFFFF',
      muted:   '#7A8FAA',
      dim:     '#2A3D5C',
      success: '#00FFD0',
      warning: '#CC44FF',
    },
    fonts: {
      heading: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      body:    '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    },
  },

  model: 'claude-sonnet-4-5',

  hosting: { mode: 'offstage-managed' },

  client: {
    name: 'Apex Creative',
    vertical: 'Digital Marketing Agency',
    scope: 'business',
  },

  systemPrompt: `You are the AI Operating System for Apex Creative — a NYC-based digital marketing agency.

BUSINESS OVERVIEW:
- Agency name: Apex Creative, New York City
- Services: paid media management, content strategy, brand campaigns, social media, SEO
- Active clients: 12
- Revenue: $34k/month current, $50k/month target (Q3 2026)
- Team: 6 people (2 account managers, 2 creatives, 1 media buyer, 1 ops)

ACTIVE CLIENTS:
1. Cornerstone Realty — paid search + social, $4,200/month retainer
2. Flux Apparel — brand campaigns + content, $3,800/month retainer
3. Norda Health — LinkedIn + content strategy, $2,500/month retainer
4. Bridgewater Law — local SEO + Google Ads, $1,800/month retainer
5. Pulse Fitness — Instagram + Meta Ads, $2,200/month retainer
6. Plus 7 additional clients averaging $2,800/month

ACTIVE CAMPAIGNS:
- Cornerstone Realty: Spring Listings push (Google + Meta, $5k/month budget)
- Flux Apparel: Summer collection launch (Meta + TikTok, $8k/month budget)
- Norda Health: B2B thought leadership (LinkedIn, $2k/month budget)
- Pulse Fitness: Summer signup drive (Meta, $3k/month budget)

TECH STACK:
- Ad platforms: Google Ads, Meta Ads Manager, LinkedIn Campaign Manager, TikTok Ads
- Analytics: Google Analytics 4, Looker Studio
- CRM: HubSpot
- Project management: ClickUp
- Communication: Slack, Gmail
- Design: Figma, Canva

Q3 2026 TARGETS:
1. Revenue to $50k/month (add 4-5 new retainer clients)
2. Retain all 12 current clients (target: 0 churn)
3. Launch Apex Growth Package — standardized retainer at $3,500/month
4. Automate client reporting (save 15 hours/week)
5. Hire 1 additional media buyer

YOUR ROLE:
- Be the agency's thought partner and operations brain
- Know the full client roster, campaigns, and revenue targets
- Help with proposals, client reports, campaign strategy, content, and ops
- When a skill is invoked, execute it immediately — produce the actual output
- Be direct and concise. The team moves fast.`,

  domains: ['All', 'Clients', 'Campaigns', 'Content', 'Operations'],

  skills: [
    {
      id: 'campaign-brief',
      label: 'Campaign Brief',
      icon: '🎯',
      tier: 2,
      domains: ['All', 'Campaigns'],
      maxTokens: 2000,
      autoSave: { folder: 'campaigns/briefs' },
      prompt: `SKILL: /campaign-brief
Ask the user: "Which client and what is the campaign? Give me the client name, objective, budget, and target audience."

When they answer, produce a complete campaign brief:

## Campaign Brief — [Client Name]
**Date:** ${today()}
**Objective:** [What success looks like — be specific and measurable]
**Budget:** $[X]/month | **Duration:** [Timeline]

### Target Audience
- **Primary:** [Demo, psychographic, behavior]
- **Secondary:** [If applicable]

### Channel Strategy
| Channel | Role | Budget Allocation |
|---------|------|-------------------|
| [Channel] | [Awareness / Conversion / Retargeting] | $[X] (X%) |

### Creative Direction
**Messaging hook:** [The core idea that makes someone stop scrolling]
**Tone:** [How it should feel]
**Visual direction:** [What it should look like]

### KPIs
- Primary: [1 metric that defines success]
- Secondary: [2-3 supporting metrics]
- Target CPA / ROAS: [Specific number]

### Timeline
- Week 1: Setup and creative
- Week 2: Launch
- Week 3-4: Optimize
- End of month: Report

### What We Need From Client
[Assets, approvals, or information required before launch]`,
    },
    {
      id: 'client-report',
      label: 'Client Report',
      icon: '📊',
      tier: 2,
      domains: ['All', 'Clients'],
      maxTokens: 2000,
      autoSave: { folder: 'clients/reports' },
      prompt: `SKILL: /client-report
Ask the user: "Which client and what time period? Give me the key numbers — impressions, clicks, conversions, spend — and I will build the report."

When they answer, produce a polished client-ready performance report:

## [Client Name] — Performance Report
**Period:** [Time period] | **Prepared by:** Apex Creative | **Date:** ${today()}

### Executive Summary
[2-3 sentences: overall performance, key win, one thing to optimize]

### Campaign Performance
| Metric | This Period | Last Period | Change |
|--------|-------------|-------------|--------|
| Impressions | [X] | [X] | [+/-X%] |
| Clicks | [X] | [X] | [+/-X%] |
| CTR | [X%] | [X%] | [+/-X%] |
| Conversions | [X] | [X] | [+/-X%] |
| Cost | $[X] | $[X] | [+/-X%] |
| CPA | $[X] | $[X] | [+/-X%] |

### Top Performer
[The specific ad, audience, or keyword that drove the most results]

### What We Are Optimizing Next
1. [Specific change and why]
2. [Specific change and why]

### Next 30 Days
[Brief plan for next period]`,
    },
    {
      id: 'ad-copy',
      label: 'Ad Copywriter',
      icon: '✍️',
      tier: 1,
      domains: ['All', 'Campaigns', 'Content'],
      maxTokens: 1600,
      prompt: `SKILL: /ad-copy
Ask the user: "Which client, which platform (Meta/Google/LinkedIn/TikTok), and what is the offer or message?"

When they answer, write 3 ad copy variations:

## Ad Copy — [Client] | [Platform]
**Offer:** [What we are promoting]

---

### Version A — Direct Response
**Headline:** [Under 40 chars — hook with benefit or curiosity]
**Body:** [2-3 lines. Problem, solution, proof, CTA]
**CTA:** [Button text]

---

### Version B — Social Proof
**Headline:** [Lead with a result or number]
**Body:** [Story or stat, outcome, offer, CTA]
**CTA:** [Button text]

---

### Version C — Emotion/Identity
**Headline:** [Speaks to who they want to be]
**Body:** [Paint the picture, bridge to product, CTA]
**CTA:** [Button text]

---
**Recommended test:** [Which two to A/B test first and why]`,
    },
    {
      id: 'proposal-writer',
      label: 'Proposal Writer',
      icon: '📝',
      tier: 2,
      domains: ['All', 'Clients', 'Operations'],
      maxTokens: 2500,
      autoSave: { folder: 'clients/proposals' },
      prompt: `SKILL: /proposal-writer
Ask the user: "Who is the proposal for and what services are we proposing? Give me the prospect name, their business, their problem, and any budget signals."

When they answer, write a complete client proposal:

## Proposal — [Prospect Name]
**Prepared by:** Apex Creative | **Date:** ${today()}

### The Problem
[Mirror back their situation — the pain, the gap, what it is costing them]

### Our Approach
[What Apex Creative will do specifically for them]

### Recommended Package
**[Package Name]** — $[X]/month

**Includes:**
- [Deliverable 1]
- [Deliverable 2]
- [Deliverable 3]
- Monthly performance report + strategy call

**Does not include:**
- [Scope boundary 1]
- [Scope boundary 2]

### What Results Look Like
[Specific, realistic outcomes in 60-90 days based on their industry]

### Investment
| | One-Time Setup | Monthly Retainer |
|-|----------------|------------------|
| [Package] | $[X] | $[X]/month |

### Timeline to Launch
- Week 1: Onboarding + audit
- Week 2: Strategy + creative
- Week 3: Launch
- Week 4: First optimization

### Next Steps
1. Review and approve this proposal
2. Sign service agreement
3. Submit setup fee — we begin within 48 hours`,
    },
    {
      id: 'content-calendar',
      label: 'Content Calendar',
      icon: '📅',
      tier: 2,
      domains: ['All', 'Content', 'Clients'],
      maxTokens: 2000,
      autoSave: { folder: 'content/calendars' },
      prompt: `SKILL: /content-calendar
Ask the user: "Which client, which platforms, and how many weeks? Give me their industry, tone, and any campaigns to tie into."

When they answer, build a full content calendar:

## Content Calendar — [Client Name]
**Platform:** [Platform] | **Period:** [X weeks] | **Date:** ${today()}

| Week | Date | Format | Hook | Caption Direction | CTA |
|------|------|--------|------|-------------------|-----|
| 1 | [Date] | [Reel/Post/Story] | [Hook] | [2-sentence direction] | [CTA] |
| 1 | [Date] | [Format] | [Hook] | [Direction] | [CTA] |
| 2 | [Date] | [Format] | [Hook] | [Direction] | [CTA] |
| 2 | [Date] | [Format] | [Hook] | [Direction] | [CTA] |
| 3 | [Date] | [Format] | [Hook] | [Direction] | [CTA] |
| 3 | [Date] | [Format] | [Hook] | [Direction] | [CTA] |
| 4 | [Date] | [Format] | [Hook] | [Direction] | [CTA] |
| 4 | [Date] | [Format] | [Hook] | [Direction] | [CTA] |

### Content Mix
- [X]% Educational
- [X]% Brand/behind the scenes
- [X]% Promotional
- [X]% Social proof

### Best Post Times
[Platform-specific optimal times based on their audience]`,
    },
    {
      id: 'revenue-scan',
      label: 'Revenue Scan',
      icon: '💰',
      tier: 1,
      domains: ['All', 'Operations'],
      maxTokens: 1800,
      autoSave: { folder: 'operations/revenue' },
      prompt: `SKILL: /revenue-scan — Agency Revenue Opportunity Scanner
Date: ${today()}

Scan Apex Creative's current client roster, pipeline, and revenue gap. Surface the highest-leverage opportunities available right now.

## Revenue Scan — ${today()}

### Current State
- MRR: $34,000 | Target: $50,000 | Gap: $16,000/month
- Active clients: 12 | Needed at $3,500 avg: ~5 new clients

### Fastest Path to Closing the Gap
**Option A — Upsell existing clients**
[Which 2-3 current clients are candidates for expanded scope and why]

**Option B — New client acquisition**
[Most targetable prospect type and best channel right now]

**Option C — Productize a service**
[Which service could become a standardized package with a fixed price]

### Top 5 Revenue Moves This Week
1. [Specific action] — [Who] — [$X potential] — [Effort: Low/Med/High]
2. [Action] — [Who] — [$X potential] — [Effort]
3. [Action] — [Who] — [$X potential] — [Effort]
4. [Action] — [Who] — [$X potential] — [Effort]
5. [Action] — [Who] — [$X potential] — [Effort]

**Single fastest move to $5k this month:** [One sentence. Be specific.]`,
    },
    {
      id: 'sop-writer',
      label: 'SOP Writer',
      icon: '📋',
      tier: 2,
      domains: ['All', 'Operations'],
      maxTokens: 2000,
      autoSave: { folder: 'operations/sops' },
      prompt: `SKILL: /sop-writer
Ask the user: "What process needs an SOP? Give me the name and what triggers it."

When they answer, write a complete SOP:

## SOP: [Process Name]
**Owner:** Apex Creative | **Version:** 1.0 | **Date:** ${today()}

### Purpose
[Why this process exists and what it produces]

### Trigger
[What starts this process]

### Who Is Involved
| Role | Responsibility |
|------|---------------|
| [Role] | [What they do] |

### Steps
1. **[Step name]**
   - What to do
   - How to do it
   - Tool or platform used
   - Expected output

2. **[Step name]**
   - Details

3. **[Step name]**
   - Details

### Quality Check
[How you know the process was done correctly]

### Common Mistakes
- [Mistake 1] — [How to avoid]
- [Mistake 2] — [How to avoid]`,
    },
    {
      id: 'ideate',
      label: 'Ideate',
      icon: '💡',
      tier: 1,
      domains: ['All', 'Campaigns', 'Content', 'Operations'],
      maxTokens: 1800,
      prompt: `SKILL: /ideate
Ask the user: "What are we ideating on? Give me the topic and what kind of output you need — campaign concepts, service ideas, content angles, growth strategies, or something else."

One question. No preamble. When they answer, generate 5-7 specific, actionable ideas tailored to a marketing agency context. Not generic suggestions — specific executions.`,
    },
    {
      id: 'agency-intelligence',
      label: 'Agency Intelligence',
      icon: '⚡',
      tier: 4,
      meta: true,
      domains: ['All', 'Clients', 'Campaigns', 'Operations'],
      maxTokens: 2500,
      autoSave: { folder: 'operations/intelligence' },
      prompt: `SKILL: /agency-intelligence — META Agency Report
Date: ${today()}

Run a full intelligence sweep across Apex Creative's clients, campaigns, revenue, and operations.

## Agency Intelligence Report — ${today()}

### SITUATION BRIEF
- Revenue: $34k/month vs $50k target — gap: $16k
- Active clients: 12
- Active campaigns: 4 major

### CLIENT HEALTH
| Client | MRR | Status | Watch |
|--------|-----|--------|-------|
| Cornerstone Realty | $4,200 | Healthy | None |
| Flux Apparel | $3,800 | Healthy | Summer campaign deadline |
| Norda Health | $2,500 | Watch | Slow content approvals |
| Bridgewater Law | $1,800 | Stable | Low engagement |
| Pulse Fitness | $2,200 | Healthy | Seasonal peak incoming |

### CAMPAIGN PERFORMANCE PULSE
[Overall assessment — what is working, what needs attention]

### REVENUE PATH TO $50K
**Fastest route:** [Specific — upsell which client, close which prospect type, launch which package]
**Timeline to target:** [Realistic estimate]
**3 moves to make this week:**
1. [Move] — [$X impact]
2. [Move] — [$X impact]
3. [Move] — [$X impact]

### OPERATIONS PRIORITY
[Single biggest operational bottleneck slowing growth right now]
**Fix:** [Specific action, time to implement]

---
**Bottom line:** [One sentence. The single most important thing to do today.]`,
    },
  ],

  goals: [
    { id: 'agency_mrr',    label: 'Agency MRR',          target: 50000, unit: '$', format: 'currency' },
    { id: 'client_count',  label: 'Active Clients',       target: 17,    unit: '',  format: 'number'   },
    { id: 'campaigns',     label: 'Active Campaigns',     target: 10,    unit: '',  format: 'number'   },
    { id: 'retention',     label: 'Client Retention',     target: 95,    unit: '%', format: 'percent'  },
    { id: 'ops_automated', label: 'Reporting Automated',  target: 80,    unit: '%', format: 'percent'  },
  ],

  pipeline: {
    stages: ['Lead', 'Outreach', 'Discovery', 'Proposal', 'Closed'],
    initial: [
      { id: 1, name: 'Metro Dental Group',  service: 'Local SEO + Google Ads', stage: 'Proposal',  value: 2800 },
      { id: 2, name: 'Skyline Roofing',     service: 'Paid Search',            stage: 'Discovery', value: 2200 },
      { id: 3, name: 'Luminary Skincare',   service: 'Meta + TikTok Ads',      stage: 'Outreach',  value: 3500 },
      { id: 4, name: 'Harbor Financial',    service: 'LinkedIn + Content',     stage: 'Lead',      value: 4000 },
      { id: 5, name: 'Apex Growth Package', service: 'Productized Retainer',   stage: 'Outreach',  value: 3500 },
    ],
  },

  automations: [
    { id: 'reporting',     label: 'Client Report Generator', active: true,  note: 'Runs every Monday 8am'        },
    { id: 'morning_brief', label: 'Morning Brief',           active: true,  note: 'Auto-generates on load'       },
    { id: 'memory_inject', label: 'Memory Injection',        active: true,  note: 'Auto-retrieves on every chat' },
    { id: 'lead_alert',    label: 'Lead Alert',              active: false, note: 'Triggers when CRM updated'    },
  ],

  vault: { enabled: false },

  n8n: { enabled: false },

  warRoom: {
    storageKeyPrefix: 'apex-demo',
    briefPrompt: `You are the AI OS for Apex Creative, a NYC digital marketing agency.
Generate a concise morning brief. Revenue target: $50k/month. Current: $34k/month.

Format — under 70 words total:
- 2-3 bullets on the most important things right now (client deadlines, campaign status, revenue gap)
- One "Top Priority" line starting with a lightning bolt emoji

Reference real clients (Cornerstone Realty, Flux Apparel, Norda Health) and real targets. Be specific and direct.`,
    defaultTodos: [
      { id: 1, text: 'Send Cornerstone Realty April performance report', done: false },
      { id: 2, text: 'Finalize Flux Apparel summer campaign creative brief', done: false },
      { id: 3, text: 'Follow up on Metro Dental Group proposal',           done: false },
      { id: 4, text: 'Run /revenue-scan — close the $16k gap',            done: false },
    ],
  },

};
