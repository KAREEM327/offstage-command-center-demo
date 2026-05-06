'use client';

import { useState, useEffect, useCallback } from 'react';
import { config } from '../aios.config';
import { Plus, Trash2, Pause, Play, Search, ChevronDown, ChevronRight, X, Clock, Calendar, Zap } from 'lucide-react';

const C = config.brand.colors;

// ── Types ─────────────────────────────────────────────────────────────────────

interface CronJob {
  id: string;
  name?: string;
  prompt?: string;
  schedule: { kind: string; expr?: string; minutes?: number; display?: string };
  enabled: boolean;
  created_at?: string;
  last_run_at?: string;
  next_run_at?: string;
  workdir?: string;
}

interface Session {
  id: string;
  model: string;
  startedAt: number;
  messageCount: number;
  preview: string;
}

interface SessionDetail {
  id: string;
  model: string;
  startedAt: number;
  messages: Array<{ role: string; content: string }>;
}

// ── Schedule presets ──────────────────────────────────────────────────────────

const PRESETS = [
  { label: 'Every morning (7am)',   value: '0 7 * * *' },
  { label: 'Every evening (6pm)',   value: '0 18 * * *' },
  { label: 'Monday morning (9am)', value: '0 9 * * 1' },
  { label: 'Hourly',               value: '0 * * * *' },
  { label: 'Every 30 minutes',     value: 'every 30m' },
  { label: 'Custom…',              value: '__custom__' },
];

const VAULT_FOLDERS = [
  '/Users/blackstarr/Documents/AIMLIGHT-Vault',
  '/Users/blackstarr/Documents/AIMLIGHT-Vault/war-room/briefs',
  '/Users/blackstarr/Documents/AIMLIGHT-Vault/world-money/research',
  '/Users/blackstarr/Documents/AIMLIGHT-Vault/offstage/clients',
  '/Users/blackstarr/Documents/AIMLIGHT-Vault/offstage/sops',
  '/Users/blackstarr/Documents/AIMLIGHT-Vault/aimlight-brand/content',
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(ts: number | string | null | undefined) {
  if (!ts) return '—';
  const d = typeof ts === 'number' ? new Date(ts * 1000) : new Date(ts);
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function scheduleLabel(job: CronJob) {
  const s = job.schedule;
  if (!s) return '—';
  if (s.display) return s.display;
  if (s.expr) return s.expr;
  if (s.minutes) return `every ${s.minutes}m`;
  if (s.kind === 'once') return 'one-time';
  return '—';
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatusDot({ enabled }: { enabled: boolean }) {
  return (
    <span style={{
      display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
      background: enabled ? C.success : C.muted,
      boxShadow: enabled ? `0 0 6px ${C.success}88` : 'none',
      flexShrink: 0,
    }} />
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      fontSize: 11, padding: '2px 8px', borderRadius: 4,
      background: `${C.primary}18`, color: C.primary, fontWeight: 600,
    }}>
      {children}
    </span>
  );
}

// ── New Schedule Form ─────────────────────────────────────────────────────────

function NewScheduleForm({ onCreated, onCancel }: { onCreated: () => void; onCancel: () => void }) {
  const [name, setName]         = useState('');
  const [prompt, setPrompt]     = useState('');
  const [preset, setPreset]     = useState(PRESETS[0].value);
  const [custom, setCustom]     = useState('');
  const [workdir, setWorkdir]   = useState(VAULT_FOLDERS[0]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const schedule = preset === '__custom__' ? custom : preset;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || !schedule.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/hermes/cron', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() || undefined, prompt: prompt.trim(), schedule, workdir }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || 'Failed to create schedule');
      } else {
        onCreated();
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box',
    background: C.bg, border: `1px solid ${C.border}`,
    borderRadius: 6, color: C.text, fontSize: 13, padding: '8px 12px',
    outline: 'none', fontFamily: 'inherit',
  };

  return (
    <form onSubmit={submit} style={{
      background: C.card, border: `1px solid ${C.primary}44`,
      borderRadius: 10, padding: 24, marginBottom: 24,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <span style={{ color: C.text, fontWeight: 700, fontSize: 15 }}>New Schedule</span>
        <button type="button" onClick={onCancel}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, padding: 4 }}>
          <X size={16} />
        </button>
      </div>

      <div style={{ display: 'grid', gap: 14 }}>
        <div>
          <label style={{ fontSize: 11, color: C.muted, fontWeight: 600, display: 'block', marginBottom: 6 }}>NAME (optional)</label>
          <input value={name} onChange={e => setName(e.target.value)}
            placeholder="Morning Market Brief" style={inputStyle} />
        </div>

        <div>
          <label style={{ fontSize: 11, color: C.muted, fontWeight: 600, display: 'block', marginBottom: 6 }}>TASK *</label>
          <textarea value={prompt} onChange={e => setPrompt(e.target.value)}
            placeholder="Research today's market movements across World Money asset classes and save a brief to world-money/research/"
            rows={4}
            style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }}
            required
          />
        </div>

        <div>
          <label style={{ fontSize: 11, color: C.muted, fontWeight: 600, display: 'block', marginBottom: 6 }}>SCHEDULE *</label>
          <select value={preset} onChange={e => setPreset(e.target.value)}
            style={{ ...inputStyle, cursor: 'pointer' }}>
            {PRESETS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
          {preset === '__custom__' && (
            <input value={custom} onChange={e => setCustom(e.target.value)}
              placeholder="Cron expression  e.g. 0 9 * * 1  or  every 2h"
              style={{ ...inputStyle, marginTop: 8 }}
              required
            />
          )}
        </div>

        <div>
          <label style={{ fontSize: 11, color: C.muted, fontWeight: 600, display: 'block', marginBottom: 6 }}>OUTPUT FOLDER</label>
          <select value={workdir} onChange={e => setWorkdir(e.target.value)}
            style={{ ...inputStyle, cursor: 'pointer' }}>
            {VAULT_FOLDERS.map(f => (
              <option key={f} value={f}>{f.replace('/Users/blackstarr/Documents/AIMLIGHT-Vault', '~/Vault')}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div style={{ marginTop: 14, padding: '8px 12px', background: '#DC262618', borderRadius: 6,
          color: '#DC2626', fontSize: 12 }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
        <button type="submit" disabled={loading || !prompt.trim() || !schedule.trim()}
          style={{
            padding: '9px 20px', borderRadius: 6, border: 'none', cursor: 'pointer',
            background: C.primary, color: '#000', fontWeight: 700, fontSize: 13,
            opacity: loading ? 0.6 : 1,
          }}>
          {loading ? 'Creating…' : 'Create Schedule'}
        </button>
        <button type="button" onClick={onCancel}
          style={{ padding: '9px 20px', borderRadius: 6, border: `1px solid ${C.border}`,
            background: 'none', color: C.muted, cursor: 'pointer', fontSize: 13 }}>
          Cancel
        </button>
      </div>
    </form>
  );
}

// ── Schedules Tab ─────────────────────────────────────────────────────────────

function SchedulesTab() {
  const [jobs, setJobs]       = useState<CronJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/hermes/cron');
      if (res.ok) setJobs(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function toggle(job: CronJob) {
    await fetch('/api/hermes/cron', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: job.id, action: job.enabled ? 'pause' : 'resume' }),
    });
    load();
  }

  async function remove(id: string) {
    await fetch('/api/hermes/cron', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    load();
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ color: C.text, fontWeight: 700, fontSize: 16 }}>Scheduled Tasks</div>
          <div style={{ color: C.muted, fontSize: 13, marginTop: 2 }}>
            Hermes runs these automatically. Results save to your vault.
          </div>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 6, border: 'none',
              background: C.primary, color: '#000', cursor: 'pointer',
              fontWeight: 700, fontSize: 13,
            }}>
            <Plus size={14} /> New Schedule
          </button>
        )}
      </div>

      {showForm && (
        <NewScheduleForm
          onCreated={() => { setShowForm(false); load(); }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {loading ? (
        <div style={{ color: C.muted, fontSize: 14, padding: '40px 0', textAlign: 'center' }}>Loading schedules…</div>
      ) : jobs.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 20px',
          border: `1px dashed ${C.border}`, borderRadius: 10,
          color: C.muted,
        }}>
          <Clock size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <div style={{ fontSize: 15, fontWeight: 600, color: C.text, marginBottom: 6 }}>No schedules yet</div>
          <div style={{ fontSize: 13 }}>Create one and Hermes will run it automatically — even when the dashboard is closed.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {jobs.map(job => (
            <div key={job.id} style={{
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 10, padding: '16px 20px',
              display: 'grid', gridTemplateColumns: '1fr auto',
              gap: 12, alignItems: 'start',
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <StatusDot enabled={job.enabled} />
                  <span style={{ color: C.text, fontWeight: 700, fontSize: 14 }}>
                    {job.name || 'Unnamed Task'}
                  </span>
                  <Tag>{scheduleLabel(job)}</Tag>
                </div>
                {job.prompt && (
                  <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.5,
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                    overflow: 'hidden', marginBottom: 8 }}>
                    {job.prompt}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 20, fontSize: 12, color: C.dim }}>
                  <span><Calendar size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                    Next: {formatDate(job.next_run_at)}
                  </span>
                  <span>Last: {formatDate(job.last_run_at)}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, paddingTop: 2 }}>
                <button onClick={() => toggle(job)}
                  title={job.enabled ? 'Pause' : 'Resume'}
                  style={{
                    padding: '6px 8px', borderRadius: 6, border: `1px solid ${C.border}`,
                    background: 'none', cursor: 'pointer',
                    color: job.enabled ? C.warning : C.success,
                  }}>
                  {job.enabled ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button onClick={() => remove(job.id)}
                  title="Delete"
                  style={{
                    padding: '6px 8px', borderRadius: 6, border: `1px solid ${C.border}`,
                    background: 'none', cursor: 'pointer', color: '#DC2626',
                  }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Sessions Tab ──────────────────────────────────────────────────────────────

function SessionsTab() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [query, setQuery]       = useState('');
  const [loading, setLoading]   = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [detail, setDetail]     = useState<SessionDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = useCallback(async (q = '') => {
    setLoading(true);
    try {
      const res = await fetch(`/api/hermes/sessions${q ? `?q=${encodeURIComponent(q)}` : ''}`);
      if (res.ok) setSessions(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const t = setTimeout(() => load(query), 300);
    return () => clearTimeout(t);
  }, [query, load]);

  async function expand(id: string) {
    if (expanded === id) { setExpanded(null); setDetail(null); return; }
    setExpanded(id);
    setDetailLoading(true);
    try {
      const res = await fetch('/api/hermes/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) setDetail(await res.json());
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <div style={{ color: C.text, fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Session History</div>
        <div style={{ color: C.muted, fontSize: 13 }}>Every conversation Hermes has had — searchable.</div>
      </div>

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: C.muted }} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search sessions…"
          style={{
            width: '100%', boxSizing: 'border-box',
            background: C.card, border: `1px solid ${C.border}`,
            borderRadius: 8, color: C.text, fontSize: 13,
            padding: '9px 12px 9px 36px', outline: 'none', fontFamily: 'inherit',
          }}
        />
      </div>

      {loading ? (
        <div style={{ color: C.muted, fontSize: 14, padding: '40px 0', textAlign: 'center' }}>Loading sessions…</div>
      ) : sessions.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 20px',
          border: `1px dashed ${C.border}`, borderRadius: 10,
          color: C.muted,
        }}>
          <Zap size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <div style={{ fontSize: 15, fontWeight: 600, color: C.text, marginBottom: 6 }}>
            {query ? 'No matching sessions' : 'No sessions yet'}
          </div>
          <div style={{ fontSize: 13 }}>
            {query ? 'Try a different search term.' : 'Run Hermes from the terminal or trigger a task from chat.'}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {sessions.map(s => (
            <div key={s.id} style={{
              background: C.card, border: `1px solid ${expanded === s.id ? C.primary + '44' : C.border}`,
              borderRadius: 10, overflow: 'hidden',
            }}>
              <button
                onClick={() => expand(s.id)}
                style={{
                  width: '100%', padding: '14px 18px', textAlign: 'left',
                  background: 'none', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 12,
                }}>
                <span style={{ color: C.muted, flexShrink: 0 }}>
                  {expanded === s.id ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    color: C.text, fontSize: 13,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    marginBottom: 4,
                  }}>
                    {s.preview || '(no user message)'}
                  </div>
                  <div style={{ display: 'flex', gap: 14, fontSize: 11, color: C.dim }}>
                    <span>{formatDate(s.startedAt)}</span>
                    <span>{s.messageCount} messages</span>
                    <span>{s.model}</span>
                  </div>
                </div>
              </button>

              {expanded === s.id && (
                <div style={{
                  borderTop: `1px solid ${C.border}`,
                  padding: '16px 18px',
                  maxHeight: 400, overflowY: 'auto',
                }}>
                  {detailLoading ? (
                    <div style={{ color: C.muted, fontSize: 13 }}>Loading…</div>
                  ) : detail?.messages ? (
                    <div style={{ display: 'grid', gap: 12 }}>
                      {detail.messages
                        .filter(m => m.role === 'user' || m.role === 'assistant')
                        .map((m, i) => (
                          <div key={i} style={{
                            display: 'flex', gap: 10, alignItems: 'flex-start',
                          }}>
                            <span style={{
                              flexShrink: 0, fontSize: 10, fontWeight: 700,
                              padding: '2px 7px', borderRadius: 4,
                              background: m.role === 'user' ? `${C.primary}22` : `${C.success}18`,
                              color: m.role === 'user' ? C.primary : C.success,
                              marginTop: 1,
                            }}>
                              {m.role === 'user' ? 'YOU' : 'HERMES'}
                            </span>
                            <div style={{
                              color: C.text, fontSize: 13, lineHeight: 1.6,
                              whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                            }}>
                              {typeof m.content === 'string'
                                ? m.content.slice(0, 1500) + (m.content.length > 1500 ? '…' : '')
                                : JSON.stringify(m.content).slice(0, 500)}
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div style={{ color: C.muted, fontSize: 13 }}>No messages to display.</div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main View ─────────────────────────────────────────────────────────────────

export default function HermesView() {
  const [tab, setTab] = useState<'schedules' | 'sessions'>('schedules');

  const tabs: Array<{ id: 'schedules' | 'sessions'; label: string; icon: React.ReactNode }> = [
    { id: 'schedules', label: 'Schedules', icon: <Clock size={14} /> },
    { id: 'sessions',  label: 'Sessions',  icon: <Search size={14} /> },
  ];

  return (
    <div style={{
      height: '100vh', overflowY: 'auto', padding: '32px 40px',
      background: 'transparent', color: C.text,
    }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: `${C.primary}22`, border: `1px solid ${C.primary}44`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={18} color={C.primary} />
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.text }}>Hermes</div>
            <div style={{ fontSize: 13, color: C.muted }}>Autonomous execution layer · v0.12.0</div>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{
        display: 'flex', gap: 4, marginBottom: 28,
        borderBottom: `1px solid ${C.border}`, paddingBottom: 0,
      }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              padding: '9px 18px', border: 'none', cursor: 'pointer',
              background: 'none', fontSize: 13, fontWeight: 600,
              color: tab === t.id ? C.primary : C.muted,
              borderBottom: `2px solid ${tab === t.id ? C.primary : 'transparent'}`,
              marginBottom: -1,
              transition: 'color 0.15s',
            }}>
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === 'schedules' ? <SchedulesTab /> : <SessionsTab />}
    </div>
  );
}
