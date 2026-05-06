# Offstage Command Center — Deploy Guide
**Audience:** Offstage Consultants (internal)  
**Use this when:** Installing a new client instance after contract is signed and intake is complete.

---

## Prerequisites

Before starting, confirm you have:
- [ ] Signed contract on file
- [ ] 50% deposit paid
- [ ] Completed client intake form
- [ ] Client's brand assets (colors, logo if applicable)
- [ ] Client's API keys OR confirmation they're on Offstage shared backend

---

## Step 1 — Clone the base repo

```bash
git clone <offstage-command-center-repo> client-name-os
cd client-name-os/agentic-os/dashboard
```

---

## Step 2 — Build the client config

Copy the blank template and fill it in from the intake form:

```bash
cp config/example.aios.config.ts aios.config.ts
```

Open `aios.config.ts` and fill every field marked `REQUIRED`. Work through it top to bottom:

### Brand section
- `name` — "Acme Command Center" or whatever the client calls it
- `sidebarLabel` — short version (1-2 words)
- `logo` — place their logo file in `/public/logo.png` and set path, or omit
- `colors.primary` — their brand accent color (hex)
- Everything else can stay as default dark theme unless client specifies otherwise

### Client section
- `name` — client's name or business name
- `vertical` — pick from the 37 Offstage verticals or write a custom string
- `scope` — `'business'` | `'personal'` | `'hybrid'` (from intake Q5)

### System prompt
This is the most important field. Write it from scratch using the intake responses.
Structure it as:
1. Who they are and what they do (2-3 sentences)
2. Their products/services with price points if known
3. Their current tech stack (tools confirmed in intake)
4. Their target clients/customers
5. Their current priorities (from intake goals)
6. AI role and behavior instructions (copy the template format from example config)

Spend time here — a good system prompt is what makes the install feel custom.

### Skills section
- Only include skills relevant to their use cases
- Use the intake "top 3-5 tasks you repeat every week" as your guide
- Rewrite each skill prompt to reference their actual business, tools, and terminology
- Remove any skills that don't apply
- Tier 4 / meta skills optional — only if they have a clear use for it

### Goals section
- Pull from intake: "key metrics you track weekly/monthly" + "top 3 priorities"
- At least 1 goal required — aim for 3-5

### War Room section
- Rewrite `briefPrompt` to reference their real products, real targets, real language
- Set `defaultTodos` to 3 tasks that are relevant to their current priorities
- Set `storageKeyPrefix` to a short slug of their name (e.g. `'acme'`)

---

## Step 3 — Set environment variables

### Client-owned mode (most common)
Client provides their own API keys. Create `.env.local`:

```bash
ANTHROPIC_API_KEY=sk-ant-...          # client's Anthropic key
PINECONE_API_KEY=...                  # client's Pinecone key
PINECONE_INDEX_NAME=...               # name of their Pinecone index
OPENROUTER_API_KEY=...                # client's OpenRouter key
OBSIDIAN_VAULT_PATH=/path/to/vault   # if using local Obsidian, otherwise omit
```

Optional n8n (only if client has n8n):
```bash
N8N_BASE_URL=https://...
N8N_API_KEY=...
N8N_WEBHOOK_SECRET=...
N8N_EMAIL_BRIEF_WEBHOOK_URL=...
```

### Offstage-managed mode
Use Offstage's shared API keys. Set `hosting.mode: 'offstage-managed'` in config.
Pull shared keys from Offstage's 1Password / secrets manager.
Track usage in the client's retainer billing notes.

---

## Step 4 — Validate the config

Run the validation script before deploying:

```bash
npm run validate
```

Fix any errors it reports before proceeding. Common issues:
- Missing required fields (name, systemPrompt, at least one skill, at least one goal)
- Empty system prompt
- Skills with no prompt text

---

## Step 5 — Deploy to staging

```bash
# Install dependencies
npm install

# Deploy to Vercel as a preview deployment
vercel --env ANTHROPIC_API_KEY=... --env PINECONE_API_KEY=... [other env vars]
```

Or push to a `staging` branch in the client's Vercel project and let it auto-deploy.

The staging URL looks like: `https://client-name-os-git-staging-offstage.vercel.app`

---

## Step 6 — Smoke test on staging

Run through this checklist before sending the staging link to the client:

**Chat**
- [ ] Chat loads and responds
- [ ] Memory injection works (ask something the system prompt should know — it should respond correctly)
- [ ] At least 2 skills fire correctly when triggered via slash command

**Views**
- [ ] War Room loads, morning brief generates
- [ ] Mission Control loads, goals display with correct labels and targets
- [ ] Kanban loads with initial pipeline items
- [ ] Skill Grid shows correct skills, domain filter works

**Integrations**
- [ ] Vault read/write works (if vault enabled)
- [ ] n8n status shows correctly (if n8n enabled)
- [ ] File drop zone ingests a test document

**Brand**
- [ ] Client's primary color shows on buttons, accents
- [ ] Sidebar label is correct
- [ ] No "AIMLIGHT" text visible anywhere in the UI

---

## Step 7 — Send staging link to client

Send the client:
- Staging URL
- Short Loom (5-10 min) walking through what's built
- Note: "Review and send feedback within [X] business days. Up to [X] revision rounds included."

---

## Step 8 — Revisions (if any)

For in-scope revisions (config changes, prompt tweaks, goal label updates):
1. Update `aios.config.ts`
2. Re-deploy to staging
3. Confirm with client

For out-of-scope requests: pause, explain it's a change order, quote it.

---

## Step 9 — Collect final payment

**Do not deploy to production until full payment is received.**

Invoice the remaining 50% once staging is approved by the client.
Wait for payment confirmation before proceeding to Step 10.

---

## Step 10 — Deploy to production

### Option A — Client's own Vercel account
1. Transfer the project to client's Vercel account OR give them deploy access
2. Set all env vars in Vercel project settings (Dashboard → Settings → Environment Variables)
3. Connect their custom domain in Vercel → Domains
4. Trigger production deploy

### Option B — Client self-hosts
1. Export build: `npm run build`
2. Send client the `.next/` output and `package.json`
3. Client runs on their own Node server or container
4. Client manages their own env vars

---

## Step 11 — Final QA on production

- [ ] Custom domain resolves with SSL
- [ ] All smoke test items pass on production URL
- [ ] No env var errors in Vercel function logs

---

## Step 12 — Handoff

1. Record the handoff walkthrough (Loom or screen record, 30-45 min)
   - All views, all skills, how to use chat, how to update goals
2. Write the 1-2 page "Your Command Center" guide (use the handoff template in `/references/`)
3. Deliver both to client
4. Confirm they can log in and use the product

Retainer begins on the go-live date.

---

## Post-Deploy Notes

Add a line to the client registry (wherever Offstage tracks active clients):
```
Client: [Name]
Vertical: [Vertical]
Deploy URL: [URL]
Hosting mode: client-owned | offstage-managed
Retainer: $[X]/month — started [date]
API keys: client-owned | offstage shared
Next check-in: [date]
```

---

## Troubleshooting

| Issue | Likely cause | Fix |
|-------|-------------|-----|
| Chat returns 500 | ANTHROPIC_API_KEY not set or invalid | Check env vars in Vercel |
| Memory not injecting | PINECONE_API_KEY or index name wrong | Verify Pinecone dashboard |
| Vault 500 errors | OBSIDIAN_VAULT_PATH not set | Set env var or disable vault in config |
| Skills not firing | Skill ID mismatch between config and chat | Check skill `id` in config matches the slash command |
| Morning brief blank | Chat API failure on load | Check browser console for fetch errors |
| n8n status always "offline" | N8N_BASE_URL not set | Expected — falls back to static. Set env var to fix |
