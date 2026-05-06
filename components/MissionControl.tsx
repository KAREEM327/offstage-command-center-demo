'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { brand } from '../lib/brand';
import { config } from '../aios.config';
import { Edit3, Check, X, RefreshCw, Zap, FileText, Users, TrendingUp } from 'lucide-react';

// ── Config-driven constants ───────────────────────────────────────────────────

const Q2_GOALS      = config.goals;
const PIPELINE_STAGES = config.pipeline?.stages ?? ['Lead', 'Outreach', 'Demo', 'Proposal', 'Closed'];
const INITIAL_PIPELINE = config.pipeline?.initial ?? [];

interface AutomationItem {
  id: string;
  label: string;
  active: boolean;
  note: string;
  source?: string;
}

const INTERNAL_AUTOMATIONS: AutomationItem[] = config.automations ?? [];

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatValue(val: number, format: string, unit: string) {
  if (format === 'currency') return `$${val.toLocaleString()}`;
  if (format === 'percent') return `${val}%`;
  return `${val}${unit}`;
}

function pct(val: number, target: number) {
  return Math.min(100, Math.round((val / target) * 100));
}

function barColor(p: number) {
  if (p >= 75) return brand.colors.success;
  if (p >= 35) return brand.colors.warning;
  return brand.colors.primary;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function GoalBar({ goal, value, onEdit }: {
  goal: typeof Q2_GOALS[0];
  value: number;
  onEdit: () => void;
}) {
  const p = pct(value, goal.target);
  const color = barColor(p);
  return (
    <div style={{ background: brand.colors.card, border: `1px solid ${brand.colors.border}`, borderRadius: '8px', padding: '14px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
        <span style={{ color: brand.colors.muted, fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em' }}>{goal.label}</span>
        <button onClick={onEdit} style={{ background: 'none', border: 'none', cursor: 'pointer', color: brand.colors.dim, padding: 0 }}>
          <Edit3 size={10} />
        </button>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '10px' }}>
        <span style={{ color: brand.colors.text, fontSize: '20px', fontWeight: 700 }}>
          {formatValue(value, goal.format, goal.unit)}
        </span>
        <span style={{ color: brand.colors.dim, fontSize: '11px' }}>
          / {formatValue(goal.target, goal.format, goal.unit)}
        </span>
      </div>
      <div style={{ height: '4px', background: brand.colors.border, borderRadius: '2px', overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${p}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ height: '100%', background: color, borderRadius: '2px', boxShadow: p > 0 ? `0 0 6px ${color}55` : 'none' }}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
        <span style={{ color, fontSize: '10px', fontWeight: 700 }}>{p}%</span>
      </div>
    </div>
  );
}

function EditModal({ goal, current, onSave, onClose }: {
  goal: typeof Q2_GOALS[0];
  current: number;
  onSave: (v: number) => void;
  onClose: () => void;
}) {
  const [val, setVal] = useState(String(current));
  const commit = () => {
    const n = parseFloat(val);
    if (!isNaN(n) && n >= 0) onSave(n);
  };
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}>
      <div style={{ background: brand.colors.surface, border: `1px solid ${brand.colors.border}`, borderRadius: '12px', padding: '24px', minWidth: '280px' }}
        onClick={e => e.stopPropagation()}>
        <p style={{ color: brand.colors.muted, fontSize: '11px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '16px' }}>
          Update — {goal.label}
        </p>
        <input
          autoFocus
          type="number"
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') onClose(); }}
          style={{
            width: '100%', background: brand.colors.card, border: `1px solid ${brand.colors.border}`,
            borderRadius: '6px', padding: '10px 12px', color: brand.colors.text, fontSize: '18px',
            fontWeight: 700, outline: 'none', boxSizing: 'border-box',
          }}
        />
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
          <button onClick={commit} style={{ flex: 1, padding: '9px', background: brand.colors.primary, border: 'none', borderRadius: '6px', color: '#000', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
            Save
          </button>
          <button onClick={onClose} style={{ padding: '9px 16px', background: 'transparent', border: `1px solid ${brand.colors.border}`, borderRadius: '6px', color: brand.colors.muted, fontSize: '12px', cursor: 'pointer' }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

const STORAGE_KEY = 'aimlight-mission-values';
const PIPELINE_KEY = 'aimlight-pipeline';

function loadValues(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
}

function loadPipeline() {
  if (typeof window === 'undefined') return INITIAL_PIPELINE;
  try { return JSON.parse(localStorage.getItem(PIPELINE_KEY) || 'null') ?? INITIAL_PIPELINE; } catch { return INITIAL_PIPELINE; }
}

export default function MissionControl() {
  const [values, setValues] = useState<Record<string, number>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [pipeline, setPipeline] = useState(INITIAL_PIPELINE);
  const [sopCount, setSopCount] = useState<number | null>(null);
  const [clientCount, setClientCount] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [n8nAutomations, setN8nAutomations] = useState<AutomationItem[]>([]);
  const [n8nConnected, setN8nConnected] = useState<boolean | null>(null);

  // Hydrate from localStorage after mount
  useEffect(() => {
    setValues(loadValues());
    setPipeline(loadPipeline());
  }, []);

  const fetchVaultCounts = async () => {
    setRefreshing(true);
    try {
      const [sops, clients, n8nStatus] = await Promise.all([
        fetch('/api/vault?folder=offstage/sops').then(r => r.json()),
        fetch('/api/vault?folder=offstage/clients').then(r => r.json()),
        fetch('/api/n8n/status').then(r => r.json()),
      ]);
      setSopCount(sops.files?.length ?? 0);
      setClientCount(clients.files?.length ?? 0);
      setN8nConnected(n8nStatus.connected ?? false);
      setN8nAutomations(
        (n8nStatus.workflows ?? []).map((w: { id: string; name: string; active: boolean; note?: string }) => ({
          id: String(w.id),
          label: w.name,
          active: w.active,
          note: w.note || (w.active ? 'live' : 'inactive'),
          source: 'n8n',
        }))
      );
    } catch { /* non-blocking */ } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchVaultCounts(); }, []);

  const getValue = (id: string) => {
    // SOPs: use real vault count if available
    if (id === 'sop_count' && sopCount !== null) return sopCount;
    return values[id] ?? 0;
  };

  const saveValue = (id: string, v: number) => {
    const next = { ...values, [id]: v };
    setValues(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setEditing(null);
  };

  const editingGoal = Q2_GOALS.find(g => g.id === editing);

  // Offstage MRR breakdown
  const emailBriefClients = Math.round((getValue('offstage_mrr') * 0.4) / 97);
  const cinematicDeals = Math.round((getValue('offstage_mrr') * 0.6) / 3500);

  const pipelineValue = pipeline.reduce((sum, c) => sum + c.value, 0);

  return (
    <div style={{ height: '100vh', overflow: 'auto', background: brand.colors.bg, padding: '28px 32px', boxSizing: 'border-box' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <p style={{ color: brand.colors.muted, fontSize: '10px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '4px' }}>
            Mission Control
          </p>
          <h1 style={{ color: brand.colors.text, fontSize: '22px', fontWeight: 700, fontFamily: brand.fonts.heading }}>
            Q2 2026 — Command View
          </h1>
        </div>
        <button
          onClick={fetchVaultCounts}
          disabled={refreshing}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: `1px solid ${brand.colors.border}`, borderRadius: '6px', padding: '8px 14px', cursor: 'pointer', color: brand.colors.muted, fontSize: '11px' }}
        >
          <RefreshCw size={11} style={{ animation: refreshing ? 'spin 0.8s linear infinite' : 'none' }} />
          Sync Vault
        </button>
      </div>

      {/* Q2 Goal Bars */}
      <div style={{ marginBottom: '28px' }}>
        <p style={{ color: brand.colors.dim, fontSize: '10px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '14px' }}>Q2 2026 Targets</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          {Q2_GOALS.map((goal, i) => (
            <motion.div key={goal.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <GoalBar goal={goal} value={getValue(goal.id)} onEdit={() => setEditing(goal.id)} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Middle row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>

        {/* Revenue Breakdown */}
        <div style={{ background: brand.colors.card, border: `1px solid ${brand.colors.border}`, borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <TrendingUp size={13} style={{ color: brand.colors.primary }} />
            <p style={{ color: brand.colors.muted, fontSize: '10px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Offstage Revenue Breakdown</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Email Brief MRR', value: `${emailBriefClients} clients × $97`, amount: emailBriefClients * 97 },
              { label: 'Cinematic Sites', value: `${cinematicDeals} deals × $3,500`, amount: cinematicDeals * 3500 },
              { label: 'Pipeline Value', value: `${pipeline.length} active`, amount: pipelineValue },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: brand.colors.surface, borderRadius: '6px' }}>
                <div>
                  <p style={{ color: brand.colors.text, fontSize: '12px', fontWeight: 600 }}>{row.label}</p>
                  <p style={{ color: brand.colors.dim, fontSize: '10px', marginTop: '2px' }}>{row.value}</p>
                </div>
                <span style={{ color: brand.colors.success, fontSize: '14px', fontWeight: 700 }}>
                  ${row.amount.toLocaleString()}
                </span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', borderTop: `1px solid ${brand.colors.border}` }}>
              <span style={{ color: brand.colors.muted, fontSize: '12px', fontWeight: 700 }}>GAP TO $10k</span>
              <span style={{ color: brand.colors.primary, fontSize: '14px', fontWeight: 700 }}>
                ${Math.max(0, 10000 - getValue('offstage_mrr')).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Active Pipeline */}
        <div style={{ background: brand.colors.card, border: `1px solid ${brand.colors.border}`, borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={13} style={{ color: brand.colors.primary }} />
              <p style={{ color: brand.colors.muted, fontSize: '10px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Active Pipeline</p>
            </div>
            {clientCount !== null && (
              <span style={{ color: brand.colors.dim, fontSize: '10px' }}>{clientCount} vault clients</span>
            )}
          </div>

          {/* Stage header */}
          <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
            {PIPELINE_STAGES.map(s => (
              <div key={s} style={{ flex: 1, textAlign: 'center', padding: '4px', background: brand.colors.surface, borderRadius: '4px' }}>
                <span style={{ color: brand.colors.dim, fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{s}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {pipeline.map(client => (
              <div key={client.id} style={{ display: 'flex', alignItems: 'center', padding: '10px 12px', background: brand.colors.surface, borderRadius: '6px', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ color: brand.colors.text, fontSize: '12px', fontWeight: 600 }}>{client.name}</p>
                  <p style={{ color: brand.colors.dim, fontSize: '10px' }}>{client.service}</p>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {PIPELINE_STAGES.map(s => (
                    <div key={s} style={{
                      width: '24px', height: '6px', borderRadius: '3px',
                      background: PIPELINE_STAGES.indexOf(s) <= PIPELINE_STAGES.indexOf(client.stage)
                        ? (client.stage === 'Closed' ? brand.colors.success : brand.colors.primary)
                        : brand.colors.border,
                    }} />
                  ))}
                </div>
                <span style={{ color: brand.colors.success, fontSize: '11px', fontWeight: 700 }}>${client.value.toLocaleString()}</span>
              </div>
            ))}
            {pipeline.length === 0 && (
              <p style={{ color: brand.colors.dim, fontSize: '12px', textAlign: 'center', padding: '16px' }}>No active pipeline. Run /income-find.</p>
            )}
          </div>
        </div>
      </div>

      {/* Automation Status */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={12} style={{ color: brand.colors.primary }} />
            <p style={{ color: brand.colors.dim, fontSize: '10px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase' }}>Automation Stack</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: n8nConnected ? brand.colors.success : brand.colors.dim }} />
            <span style={{ color: brand.colors.dim, fontSize: '10px' }}>
              {n8nConnected === null ? 'checking n8n…' : n8nConnected ? 'n8n connected' : 'n8n not configured'}
            </span>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          {[...n8nAutomations, ...INTERNAL_AUTOMATIONS].map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.05 }}
              style={{ background: brand.colors.card, border: `1px solid ${a.active ? brand.colors.success + '33' : brand.colors.border}`, borderRadius: '8px', padding: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <div style={{ width: '7px', height: '7px', borderRadius: '50%', flexShrink: 0, background: a.active ? brand.colors.success : brand.colors.dim, boxShadow: a.active ? `0 0 6px ${brand.colors.success}` : 'none', animation: a.active ? 'pulse-glow 2s ease-in-out infinite' : 'none' }} />
                <span style={{ color: brand.colors.text, fontSize: '12px', fontWeight: 600 }}>{a.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FileText size={9} style={{ color: brand.colors.dim }} />
                  <span style={{ color: brand.colors.dim, fontSize: '10px' }}>{a.note}</span>
                </div>
                {a.source === 'n8n' && (
                  <span style={{ color: brand.colors.primary, fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em' }}>n8n</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Edit modal */}
      {editingGoal && (
        <EditModal
          goal={editingGoal}
          current={getValue(editingGoal.id)}
          onSave={v => saveValue(editingGoal.id, v)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
