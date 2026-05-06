'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { brand } from '../lib/brand';
import { Plus, X, RefreshCw, GripVertical, Tag } from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────

type Column = 'backlog' | 'inprogress' | 'done';
type Domain = 'Offstage' | 'World Money' | 'AIMLIGHT' | 'System' | 'General';

interface Card {
  id: string;
  title: string;
  domain: Domain;
  col: Column;
  source?: 'vault' | 'manual';
  createdAt: number;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const COLUMNS: { id: Column; label: string; accent: string }[] = [
  { id: 'backlog',    label: 'Backlog',      accent: brand.colors.dim },
  { id: 'inprogress', label: 'In Progress',  accent: brand.colors.primary },
  { id: 'done',       label: 'Done',         accent: brand.colors.success },
];

const DOMAINS: Domain[] = ['Offstage', 'World Money', 'AIMLIGHT', 'System', 'General'];

const DOMAIN_COLORS: Record<Domain, string> = {
  'Offstage':     '#FF4F00',
  'World Money':  '#FFB300',
  'AIMLIGHT':     '#7C3AED',
  'System':       '#06B6D4',
  'General':      '#888888',
};

const STORAGE_KEY = 'aimlight-kanban-v1';

const SEED_CARDS: Card[] = [
  { id: 'seed-1', title: 'Demo Email Brief to first client', domain: 'Offstage', col: 'inprogress', source: 'manual', createdAt: Date.now() - 3 },
  { id: 'seed-2', title: 'Publish Cinematic Sites to market', domain: 'Offstage', col: 'backlog', source: 'manual', createdAt: Date.now() - 2 },
  { id: 'seed-3', title: 'Write onboarding SOP for Offstage', domain: 'Offstage', col: 'backlog', source: 'manual', createdAt: Date.now() - 1 },
  { id: 'seed-4', title: 'World Money: research 5 asset classes', domain: 'World Money', col: 'backlog', source: 'manual', createdAt: Date.now() },
  { id: 'seed-5', title: 'AIOS Build Handoff', domain: 'System', col: 'done', source: 'vault', createdAt: Date.now() },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugToTitle(filename: string): string {
  return filename
    .replace(/^\d{4}-\d{2}-\d{2}-/, '')   // strip date prefix
    .replace(/\.md$/, '')                  // strip extension
    .replace(/-/g, ' ')                    // dashes → spaces
    .replace(/\b\w/g, c => c.toUpperCase()); // title case
}

function guessDomain(title: string): Domain {
  const t = title.toLowerCase();
  if (t.includes('offstage') || t.includes('sop') || t.includes('client') || t.includes('email brief') || t.includes('cinematic')) return 'Offstage';
  if (t.includes('world money') || t.includes('invest') || t.includes('stock') || t.includes('crypto') || t.includes('asset')) return 'World Money';
  if (t.includes('aimlight') || t.includes('coaching') || t.includes('book') || t.includes('social')) return 'AIMLIGHT';
  if (t.includes('aios') || t.includes('build') || t.includes('system') || t.includes('vault') || t.includes('handoff')) return 'System';
  return 'General';
}

function uid() { return Math.random().toString(36).slice(2, 10); }

function load(): Card[] {
  if (typeof window === 'undefined') return SEED_CARDS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : SEED_CARDS;
  } catch { return SEED_CARDS; }
}

function save(cards: Card[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

// ── Card component ─────────────────────────────────────────────────────────────

function KanbanCard({
  card,
  onDelete,
  onDragStart,
}: {
  card: Card;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      draggable
      onDragStart={e => onDragStart(e, card.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: brand.colors.surface,
        border: `1px solid ${brand.colors.border}`,
        borderLeft: `3px solid ${DOMAIN_COLORS[card.domain]}`,
        borderRadius: '6px',
        padding: '12px',
        cursor: 'grab',
        userSelect: 'none',
        transition: 'opacity 0.15s',
        opacity: 1,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
        <GripVertical size={12} style={{ color: brand.colors.dim, flexShrink: 0, marginTop: '2px', opacity: hovered ? 1 : 0.3, transition: 'opacity 0.15s' }} />
        <span style={{ color: brand.colors.text, fontSize: '12px', lineHeight: 1.5, flex: 1 }}>{card.title}</span>
        {hovered && (
          <button
            onClick={e => { e.stopPropagation(); onDelete(card.id); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: brand.colors.dim, padding: 0, flexShrink: 0, display: 'flex' }}
          >
            <X size={11} />
          </button>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px' }}>
        <Tag size={8} style={{ color: DOMAIN_COLORS[card.domain] }} />
        <span style={{ color: DOMAIN_COLORS[card.domain], fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          {card.domain}
        </span>
        {card.source === 'vault' && (
          <span style={{ color: brand.colors.dim, fontSize: '9px', marginLeft: '6px' }}>· vault</span>
        )}
      </div>
    </div>
  );
}

// ── Add card form ─────────────────────────────────────────────────────────────

function AddCard({ onAdd }: { onAdd: (title: string, domain: Domain) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [domain, setDomain] = useState<Domain>('Offstage');
  const inputRef = useRef<HTMLInputElement>(null);

  const commit = () => {
    if (!title.trim()) return;
    onAdd(title.trim(), domain);
    setTitle('');
    setOpen(false);
  };

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 50); }, [open]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 12px', background: 'transparent',
          border: `1px dashed ${brand.colors.border}`, borderRadius: '6px',
          cursor: 'pointer', color: brand.colors.dim, fontSize: '12px',
          transition: 'border-color 0.15s, color 0.15s',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = brand.colors.primary; (e.currentTarget as HTMLButtonElement).style.color = brand.colors.primary; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = brand.colors.border; (e.currentTarget as HTMLButtonElement).style.color = brand.colors.dim; }}
      >
        <Plus size={12} /> Add card
      </button>
    );
  }

  return (
    <div style={{ background: brand.colors.surface, border: `1px solid ${brand.colors.primary}44`, borderRadius: '6px', padding: '12px' }}>
      <input
        ref={inputRef}
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setOpen(false); }}
        placeholder="Task title..."
        style={{
          width: '100%', background: brand.colors.card, border: `1px solid ${brand.colors.border}`,
          borderRadius: '4px', padding: '8px 10px', color: brand.colors.text, fontSize: '12px',
          outline: 'none', boxSizing: 'border-box', marginBottom: '8px',
        }}
      />
      <select
        value={domain}
        onChange={e => setDomain(e.target.value as Domain)}
        style={{
          width: '100%', background: brand.colors.card, border: `1px solid ${brand.colors.border}`,
          borderRadius: '4px', padding: '6px 8px', color: brand.colors.text, fontSize: '11px',
          outline: 'none', marginBottom: '8px', boxSizing: 'border-box',
        }}
      >
        {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
      </select>
      <div style={{ display: 'flex', gap: '6px' }}>
        <button onClick={commit} style={{ flex: 1, padding: '7px', background: brand.colors.primary, border: 'none', borderRadius: '4px', color: '#000', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>
          Add
        </button>
        <button onClick={() => setOpen(false)} style={{ padding: '7px 12px', background: 'transparent', border: `1px solid ${brand.colors.border}`, borderRadius: '4px', color: brand.colors.muted, fontSize: '11px', cursor: 'pointer' }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function Kanban() {
  const [cards, setCards] = useState<Card[]>([]);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<Column | null>(null);
  const [pulling, setPulling] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      setCards(load());
      initialized.current = true;
    }
  }, []);

  const persist = useCallback((next: Card[]) => {
    setCards(next);
    save(next);
  }, []);

  // Pull vault decisions into Backlog
  const pullFromVault = async () => {
    setPulling(true);
    try {
      const res = await fetch('/api/vault?folder=war-room/decisions');
      const data = await res.json();
      const files: string[] = data.files || [];
      const existing = new Set(cards.map(c => c.title.toLowerCase()));
      const newCards: Card[] = files
        .map((f: string) => slugToTitle(f))
        .filter(t => !existing.has(t.toLowerCase()))
        .map(title => ({
          id: uid(),
          title,
          domain: guessDomain(title),
          col: 'backlog' as Column,
          source: 'vault' as const,
          createdAt: Date.now(),
        }));
      if (newCards.length > 0) persist([...cards, ...newCards]);
    } catch { /* non-blocking */ }
    setPulling(false);
  };

  const addCard = (col: Column) => (title: string, domain: Domain) => {
    persist([...cards, { id: uid(), title, domain, col, source: 'manual', createdAt: Date.now() }]);
  };

  const deleteCard = (id: string) => persist(cards.filter(c => c.id !== id));

  // Drag handlers
  const onDragStart = (e: React.DragEvent, id: string) => {
    setDragId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e: React.DragEvent, col: Column) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(col);
  };

  const onDrop = (col: Column) => {
    if (!dragId) return;
    persist(cards.map(c => c.id === dragId ? { ...c, col } : c));
    setDragId(null);
    setDragOver(null);
  };

  const onDragEnd = () => {
    setDragId(null);
    setDragOver(null);
  };

  const colCards = (col: Column) =>
    cards.filter(c => c.col === col).sort((a, b) => a.createdAt - b.createdAt);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: brand.colors.bg, overflow: 'hidden' }}>

      {/* Header */}
      <div style={{ padding: '20px 28px 16px', borderBottom: `1px solid ${brand.colors.border}`, background: brand.colors.surface, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ color: brand.colors.muted, fontSize: '10px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '2px' }}>Kanban</p>
          <h2 style={{ color: brand.colors.text, fontSize: '18px', fontWeight: 700, fontFamily: brand.fonts.heading }}>Task Board</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: brand.colors.dim, fontSize: '11px' }}>{cards.length} tasks</span>
          <button
            onClick={pullFromVault}
            disabled={pulling}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: `1px solid ${brand.colors.border}`, borderRadius: '6px', padding: '7px 14px', cursor: 'pointer', color: brand.colors.muted, fontSize: '11px' }}
          >
            <RefreshCw size={10} style={{ animation: pulling ? 'spin 0.8s linear infinite' : 'none' }} />
            Pull from Vault
          </button>
        </div>
      </div>

      {/* Board */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0', overflow: 'hidden' }}>
        {COLUMNS.map(({ id: col, label, accent }) => {
          const colList = colCards(col);
          const isDragTarget = dragOver === col;
          return (
            <div
              key={col}
              onDragOver={e => onDragOver(e, col)}
              onDragLeave={() => setDragOver(null)}
              onDrop={() => onDrop(col)}
              onDragEnd={onDragEnd}
              style={{
                display: 'flex',
                flexDirection: 'column',
                borderRight: col !== 'done' ? `1px solid ${brand.colors.border}` : 'none',
                background: isDragTarget ? `${accent}08` : 'transparent',
                transition: 'background 0.15s',
              }}
            >
              {/* Column header */}
              <div style={{ padding: '16px 20px 12px', borderBottom: `1px solid ${brand.colors.border}`, flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: accent }} />
                  <span style={{ color: brand.colors.text, fontSize: '12px', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    {label}
                  </span>
                  <span style={{
                    background: `${accent}22`, color: accent,
                    fontSize: '10px', fontWeight: 700, padding: '2px 7px',
                    borderRadius: '10px', marginLeft: 'auto',
                  }}>
                    {colList.length}
                  </span>
                </div>
              </div>

              {/* Cards */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {colList.map(card => (
                  <KanbanCard
                    key={card.id}
                    card={card}
                    onDelete={deleteCard}
                    onDragStart={onDragStart}
                  />
                ))}

                {/* Drop hint */}
                {isDragTarget && dragId && !colList.find(c => c.id === dragId) && (
                  <div style={{
                    height: '44px',
                    border: `2px dashed ${accent}66`,
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: accent,
                    fontSize: '11px',
                    opacity: 0.8,
                  }}>
                    Drop here
                  </div>
                )}

                {/* Add card (Backlog + In Progress) */}
                {col !== 'done' && (
                  <div style={{ marginTop: '4px' }}>
                    <AddCard onAdd={addCard(col)} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
