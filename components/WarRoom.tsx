'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { brand, domains } from '../lib/brand';
import { config } from '../aios.config';
import SkillGrid from './SkillGrid';
import Chat from './Chat';
import { CheckSquare, Plus, X, RefreshCw, Loader2 } from 'lucide-react';
import FileDropZone from './FileDropZone';

// ── Config-driven constants ───────────────────────────────────────────────────

const PREFIX        = config.warRoom?.storageKeyPrefix ?? config.client.name.toLowerCase().replace(/\s+/g, '-');
const TODOS_KEY     = `${PREFIX}-warroom-todos`;
const BRIEF_DATE_KEY = `${PREFIX}-brief-date`;
const BRIEF_CACHE_KEY = `${PREFIX}-brief-cache`;

const DEFAULT_TODOS = config.warRoom?.defaultTodos ?? [];

const BRIEF_PROMPT = config.warRoom?.briefPrompt ??
  `Generate a concise morning brief for ${config.client.name}. 2-3 bullet points on what matters most right now, plus one top priority line starting with ⚡. Under 60 words. No fluff.`;

function loadTodos() {
  if (typeof window === 'undefined') return DEFAULT_TODOS;
  try { return JSON.parse(localStorage.getItem(TODOS_KEY) || 'null') ?? DEFAULT_TODOS; } catch { return DEFAULT_TODOS; }
}

export default function WarRoom() {
  const [domain, setDomain] = useState('All');
  const [pendingSkill, setPendingSkill] = useState<{ id: string; label: string } | null>(null);
  const [todos, setTodosRaw] = useState(DEFAULT_TODOS);
  const [newTodo, setNewTodo] = useState('');

  // Hydrate todos from localStorage after mount
  useEffect(() => { setTodosRaw(loadTodos()); }, []);

  const setTodos = (next: typeof DEFAULT_TODOS | ((prev: typeof DEFAULT_TODOS) => typeof DEFAULT_TODOS)) => {
    setTodosRaw(prev => {
      const value = typeof next === 'function' ? next(prev) : next;
      localStorage.setItem(TODOS_KEY, JSON.stringify(value));
      return value;
    });
  };

  const [brief, setBrief] = useState('');
  const [briefLoading, setBriefLoading] = useState(false);

  const generateBrief = useCallback(async () => {
    setBriefLoading(true);
    setBrief('');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: BRIEF_PROMPT }],
        }),
      });
      const data = await res.json();
      const briefText = data.message || 'Brief unavailable.';
      setBrief(briefText);

      // Cache so we don't regenerate until tomorrow
      localStorage.setItem(BRIEF_CACHE_KEY, briefText);
      localStorage.setItem(BRIEF_DATE_KEY, new Date().toDateString());

      // Auto-save to Obsidian vault
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      fetch('/api/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folder: 'war-room/briefs',
          title: `Morning Brief — ${today}`,
          content: briefText,
        }),
      }).catch(() => null); // fire and forget
    } catch {
      setBrief('Could not generate brief. Check connection.');
    } finally {
      setBriefLoading(false);
    }
  }, []);

  // Auto-generate once per day — skip if we already ran today
  useEffect(() => {
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem(BRIEF_DATE_KEY);
    const cached = localStorage.getItem(BRIEF_CACHE_KEY);
    if (lastDate === today && cached) {
      setBrief(cached);
    } else {
      generateBrief();
    }
  }, [generateBrief]);

  const handleSkillClick = (id: string, label: string) => {
    setPendingSkill({ id, label });
  };

  const toggleTodo = (id: number) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const addTodo = () => {
    if (!newTodo.trim()) return;
    setTodos(prev => [...prev, { id: Date.now(), text: newTodo.trim(), done: false }]);
    setNewTodo('');
  };

  const removeTodo = (id: number) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  // Split brief into bullet lines + top priority line
  const briefLines = brief.split('\n').filter(l => l.trim());
  const priorityLine = briefLines.find(l => l.includes('⚡'));
  const bodyLines = briefLines.filter(l => !l.includes('⚡'));

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>

      {/* Background image */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        backgroundImage: 'url(/warroom-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }} />

      {/* Dark overlay — keeps UI readable */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 1,
        background: 'rgba(10, 10, 10, 0.82)',
        backdropFilter: 'blur(1px)',
      }} />

      {/* All content sits above */}
      <div style={{ position: 'relative', zIndex: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>

      {/* Top bar */}
      <div style={{
        padding: '16px 28px',
        borderBottom: `1px solid ${brand.colors.border}`,
        background: brand.colors.surface,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '7px', height: '7px',
            background: brand.colors.success,
            borderRadius: '50%',
            boxShadow: `0 0 8px ${brand.colors.success}`,
            animation: 'pulse-glow 2s ease-in-out infinite',
          }} />
          <span style={{ color: brand.colors.text, fontSize: '14px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            War Room
          </span>
          <span style={{ color: brand.colors.dim, fontSize: '11px' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        {/* Domain selector */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {domains.map(d => (
            <button
              key={d}
              onClick={() => setDomain(d)}
              style={{
                padding: '6px 14px',
                background: domain === d ? brand.colors.primary : 'transparent',
                border: `1px solid ${domain === d ? brand.colors.primary : brand.colors.border}`,
                borderRadius: '20px',
                cursor: 'pointer',
                color: domain === d ? '#000' : brand.colors.muted,
                fontSize: '11px',
                fontWeight: domain === d ? 700 : 400,
                transition: 'all 0.15s ease',
              }}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Main layout */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Left panel — skills + chat */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Skills */}
          <div style={{
            padding: '18px 28px',
            borderBottom: `1px solid ${brand.colors.border}`,
            background: brand.colors.surface,
            flexShrink: 0,
          }}>
            <SkillGrid onSkillClick={handleSkillClick} domain={domain} />
          </div>

          {/* Chat */}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <Chat
              pendingSkill={pendingSkill}
              clearPendingSkill={() => setPendingSkill(null)}
              domain={domain}
            />
          </div>
        </div>

        {/* Right panel */}
        <div style={{
          width: '300px',
          minWidth: '300px',
          borderLeft: `1px solid ${brand.colors.border}`,
          background: brand.colors.surface,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>

          {/* Ingest Document */}
          <FileDropZone />

          {/* Morning Brief */}
          <div style={{ padding: '20px', borderBottom: `1px solid ${brand.colors.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <p style={{ color: brand.colors.muted, fontSize: '10px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase' }}>
                Morning Brief
              </p>
              <button
                onClick={generateBrief}
                disabled={briefLoading}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: briefLoading ? 'default' : 'pointer',
                  color: brand.colors.dim,
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                }}
                title="Regenerate brief"
              >
                <RefreshCw
                  size={11}
                  style={{ animation: briefLoading ? 'spin 1s linear infinite' : 'none' }}
                />
              </button>
            </div>

            <div style={{
              background: brand.colors.card,
              border: `1px solid ${brand.colors.border}`,
              borderRadius: '8px',
              padding: '14px',
              minHeight: '80px',
            }}>
              {briefLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: brand.colors.dim, fontSize: '12px' }}>
                  <Loader2 size={12} style={{ animation: 'spin 0.8s linear infinite', color: brand.colors.primary }} />
                  Generating...
                </div>
              ) : (
                <>
                  <div style={{ color: brand.colors.muted, fontSize: '12px', lineHeight: 1.65 }}>
                    {bodyLines.map((line, i) => {
                      const clean = line.replace(/^[-*•]\s*/, '');
                      return (
                        <div key={i} style={{ display: 'flex', gap: '6px', marginBottom: '4px' }}>
                          <span style={{ color: brand.colors.primary, flexShrink: 0 }}>·</span>
                          <span>{clean}</span>
                        </div>
                      );
                    })}
                  </div>
                  {priorityLine && (
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: `1px solid ${brand.colors.border}` }}>
                      <p style={{ color: brand.colors.primary, fontSize: '11px', fontWeight: 600 }}>
                        {priorityLine.replace(/^[-*•]\s*/, '')}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Today's Focus */}
          <div style={{ flex: 1, padding: '20px', overflow: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <p style={{ color: brand.colors.muted, fontSize: '10px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase' }}>
                Today&apos;s Focus
              </p>
              <span style={{ color: brand.colors.dim, fontSize: '10px' }}>
                {todos.filter(t => t.done).length}/{todos.length}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
              {todos.map(todo => (
                <motion.div
                  key={todo.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '9px 10px',
                    background: brand.colors.card,
                    border: `1px solid ${todo.done ? brand.colors.success + '33' : brand.colors.border}`,
                    borderRadius: '6px',
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease',
                  }}
                  onClick={() => toggleTodo(todo.id)}
                >
                  <CheckSquare
                    size={13}
                    style={{ color: todo.done ? brand.colors.success : brand.colors.dim, marginTop: '2px', flexShrink: 0 }}
                  />
                  <span style={{
                    color: todo.done ? brand.colors.dim : brand.colors.text,
                    fontSize: '12px',
                    lineHeight: 1.5,
                    flex: 1,
                    textDecoration: todo.done ? 'line-through' : 'none',
                  }}>
                    {todo.text}
                  </span>
                  <button
                    onClick={e => { e.stopPropagation(); removeTodo(todo.id); }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: brand.colors.dim, padding: 0, flexShrink: 0, opacity: 0.6 }}
                  >
                    <X size={11} />
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Add todo */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                value={newTodo}
                onChange={e => setNewTodo(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addTodo()}
                placeholder="Add task..."
                style={{
                  flex: 1,
                  background: brand.colors.card,
                  border: `1px solid ${brand.colors.border}`,
                  borderRadius: '6px',
                  padding: '8px 10px',
                  color: brand.colors.text,
                  fontSize: '12px',
                  outline: 'none',
                  fontFamily: brand.fonts.body,
                }}
              />
              <button
                onClick={addTodo}
                style={{
                  width: '30px',
                  height: '30px',
                  background: brand.colors.primary,
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Plus size={14} style={{ color: '#000' }} />
              </button>
            </div>
          </div>

          {/* Status bar */}
          <div style={{
            padding: '10px 20px',
            borderTop: `1px solid ${brand.colors.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span style={{ color: brand.colors.dim, fontSize: '10px' }}>claude-opus-4-5</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '5px', height: '5px', background: brand.colors.success, borderRadius: '50%' }} />
              <span style={{ color: brand.colors.dim, fontSize: '10px' }}>live</span>
            </div>
          </div>
        </div>
      </div>
      </div> {/* /content wrapper */}
    </div>
  );
}
