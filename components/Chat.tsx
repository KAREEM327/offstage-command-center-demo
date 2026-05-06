'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, Save, Check, X, ChevronDown, Zap } from 'lucide-react';
import { brand } from '../lib/brand';
import type { VaultFolder } from '../lib/vault';
import { getSkillPrompt } from '../lib/skills';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  ts: number;
}

interface ChatProps {
  pendingSkill: { id: string; label: string } | null;
  clearPendingSkill: () => void;
  domain: string;
}

/** Minimal markdown → JSX: bold, inline code, bullet lists */
function renderContent(text: string) {
  const lines = text.split('\n');
  const nodes: React.ReactNode[] = [];

  lines.forEach((line, li) => {
    // bullet list
    const bullet = line.match(/^[-*•]\s+(.*)/);
    if (bullet) {
      nodes.push(
        <div key={li} style={{ display: 'flex', gap: '8px', marginBottom: '3px' }}>
          <span style={{ color: brand.colors.primary, flexShrink: 0 }}>·</span>
          <span>{renderInline(bullet[1])}</span>
        </div>
      );
      return;
    }
    // numbered list
    const numbered = line.match(/^(\d+)\.\s+(.*)/);
    if (numbered) {
      nodes.push(
        <div key={li} style={{ display: 'flex', gap: '8px', marginBottom: '3px' }}>
          <span style={{ color: brand.colors.primary, flexShrink: 0, minWidth: '16px' }}>{numbered[1]}.</span>
          <span>{renderInline(numbered[2])}</span>
        </div>
      );
      return;
    }
    // heading
    const h1 = line.match(/^#\s+(.*)/);
    if (h1) {
      nodes.push(<p key={li} style={{ color: brand.colors.text, fontWeight: 700, fontSize: '16px', margin: '14px 0 6px', fontFamily: brand.fonts.heading }}>{h1[1]}</p>);
      return;
    }
    const h3 = line.match(/^###\s+(.*)/);
    if (h3) {
      nodes.push(<p key={li} style={{ color: brand.colors.text, fontWeight: 700, fontSize: '13px', margin: '10px 0 4px', letterSpacing: '0.05em' }}>{h3[1]}</p>);
      return;
    }
    const h2 = line.match(/^##\s+(.*)/);
    if (h2) {
      nodes.push(<p key={li} style={{ color: brand.colors.text, fontWeight: 700, fontSize: '14px', margin: '12px 0 4px', letterSpacing: '0.05em' }}>{h2[1]}</p>);
      return;
    }
    // hr
    if (line.match(/^---+$/)) {
      nodes.push(<hr key={li} style={{ border: 'none', borderTop: `1px solid ${brand.colors.border}`, margin: '10px 0' }} />);
      return;
    }
    // empty line → spacer
    if (line.trim() === '') {
      nodes.push(<div key={li} style={{ height: '6px' }} />);
      return;
    }
    // default paragraph
    nodes.push(<span key={li} style={{ display: 'block' }}>{renderInline(line)}</span>);
  });

  return <>{nodes}</>;
}

function renderInline(text: string): React.ReactNode {
  // Split on **bold** and `code`
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} style={{ color: brand.colors.text, fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} style={{
          background: brand.colors.bg,
          border: `1px solid ${brand.colors.border}`,
          borderRadius: '3px',
          padding: '1px 5px',
          fontSize: '12px',
          fontFamily: 'monospace',
          color: brand.colors.primary,
        }}>{part.slice(1, -1)}</code>
      );
    }
    return part;
  });
}

const FOLDERS: { value: VaultFolder; label: string }[] = [
  { value: '_inbox',               label: 'Inbox' },
  { value: 'war-room/briefs',      label: 'War Room › Briefs' },
  { value: 'war-room/decisions',   label: 'War Room › Decisions' },
  { value: 'offstage/clients',     label: 'Offstage › Clients' },
  { value: 'offstage/sops',        label: 'Offstage › SOPs' },
  { value: 'offstage/proposals',   label: 'Offstage › Proposals' },
  { value: 'world-money/research', label: 'World Money › Research' },
  { value: 'aimlight-brand/content', label: 'AIMLIGHT › Content' },
];

function detectFolder(text: string): VaultFolder {
  const t = text.toLowerCase();
  if (t.includes('sop') || t.includes('standard operating') || t.includes('step-by-step process')) return 'offstage/sops';
  if (t.includes('proposal') || t.includes('quote') || t.includes('pricing')) return 'offstage/proposals';
  if (t.includes('client') || t.includes('onboard')) return 'offstage/clients';
  if (t.includes('brief') || t.includes('morning') || t.includes('top priority')) return 'war-room/briefs';
  if (t.includes('decision') || t.includes('we decided') || t.includes('going with')) return 'war-room/decisions';
  if (t.includes('research') || t.includes('market') || t.includes('invest') || t.includes('stock') || t.includes('crypto')) return 'world-money/research';
  if (t.includes('content') || t.includes('post') || t.includes('caption') || t.includes('book') || t.includes('chapter')) return 'aimlight-brand/content';
  return '_inbox';
}

function extractTitle(text: string): string {
  const firstLine = text.split('\n').find(l => l.trim())?.trim() || '';
  const clean = firstLine.replace(/^#+\s*/, '').replace(/^\*\*/, '').replace(/\*\*$/, '').slice(0, 60);
  return clean || 'Chat export';
}

export default function Chat({ pendingSkill, clearPendingSkill, domain }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `War Room online. ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.\n\nDomain: **${domain}**. What are we building today?`,
      ts: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Save-to-vault state
  const [saveOpen, setSaveOpen] = useState<number | null>(null);
  const [saveFolder, setSaveFolder] = useState<VaultFolder>('_inbox');
  const [saveStatus, setSaveStatus] = useState<Map<number, 'saving' | 'done' | 'error'>>(new Map());

  const openSave = (msg: Message) => {
    setSaveFolder(detectFolder(msg.content));
    setSaveOpen(msg.ts);
  };

  const saveMessage = useCallback(async (msg: Message) => {
    setSaveStatus(prev => new Map(prev).set(msg.ts, 'saving'));
    setSaveOpen(null);
    try {
      const res = await fetch('/api/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folder: saveFolder,
          title: extractTitle(msg.content),
          content: msg.content,
        }),
      });
      if (!res.ok) throw new Error();
      setSaveStatus(prev => new Map(prev).set(msg.ts, 'done'));
      setTimeout(() => setSaveStatus(prev => { const m = new Map(prev); m.delete(msg.ts); return m; }), 2500);
    } catch {
      setSaveStatus(prev => new Map(prev).set(msg.ts, 'error'));
      setTimeout(() => setSaveStatus(prev => { const m = new Map(prev); m.delete(msg.ts); return m; }), 2500);
    }
  }, [saveFolder]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Track which skill is active for auto-save
  const activeSkillRef = useRef<string | null>(null);

  const sendMessage = useCallback(async (text?: string) => {
    const content = text || input.trim();
    if (!content || loading) return;

    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';

    // Detect skill invocation — replace with real prompt
    const skillMatch = content.match(/^\/([a-z-]+)$/);
    const skillConfig = skillMatch ? getSkillPrompt(skillMatch[1]) : null;
    const messageContent = skillConfig ? skillConfig.prompt : content;
    const maxTokens = skillConfig?.maxTokens;
    if (skillConfig && skillMatch) activeSkillRef.current = skillMatch[1];

    // Show the original /command to the user, not the expanded prompt
    const userMsg: Message = { role: 'user', content, ts: Date.now() };
    // But send the expanded prompt to the API
    const apiMsg = { role: 'user' as const, content: messageContent };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setLoading(true);

    try {
      const apiMessages = [...messages.map(m => ({ role: m.role, content: m.content })), apiMsg];
      const body: Record<string, unknown> = { messages: apiMessages };
      if (maxTokens) body.maxTokens = maxTokens;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `API error ${res.status}`);

      const assistantContent = data.message || 'Error — try again.';

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: assistantContent,
        ts: Date.now(),
      }]);

      // Auto-save if skill has autoSave config
      if (skillConfig?.autoSave) {
        const folder = skillConfig.autoSave.folder;
        const titleLine = assistantContent.split('\n').find((l: string) => l.trim())?.replace(/^#+\s*/, '').slice(0, 60) || content;
        fetch('/api/vault', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ folder, title: titleLine, content: assistantContent }),
        }).catch(() => null);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Connection error.';
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠ ${msg}`,
        ts: Date.now(),
      }]);
    } finally {
      activeSkillRef.current = null;
      setLoading(false);
      inputRef.current?.focus();
    }
  }, [input, loading, messages]);

  // Handle skill button click — queue if loading, don't silently drop
  useEffect(() => {
    if (pendingSkill && !loading) {
      sendMessage(`/${pendingSkill.id}`);
      clearPendingSkill();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingSkill]);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    // auto-resize
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: brand.colors.bg }}>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.ts}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}
            >
              {msg.role === 'assistant' && (
                <div style={{ display: 'flex', gap: '12px', maxWidth: '82%' }}>
                  <div style={{
                    width: '28px', height: '28px', minWidth: '28px',
                    background: brand.colors.primary, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '12px', fontWeight: 700, color: '#000', marginTop: '2px',
                  }}>
                    A
                  </div>
                  <div style={{ position: 'relative' }}>
                    <div style={{
                      background: brand.colors.card,
                      border: `1px solid ${brand.colors.border}`,
                      borderRadius: '0 12px 12px 12px',
                      padding: '14px 18px',
                    }}>
                      <div style={{ color: brand.colors.text, fontSize: '13.5px', lineHeight: 1.75 }}>
                        {renderContent(msg.content)}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
                        <p style={{ color: brand.colors.dim, fontSize: '10px' }}>
                          {new Date(msg.ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        {/* Save button */}
                        {saveStatus.get(msg.ts) === 'done' ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Check size={11} style={{ color: brand.colors.success }} />
                            <span style={{ color: brand.colors.success, fontSize: '10px' }}>Saved</span>
                          </div>
                        ) : saveStatus.get(msg.ts) === 'error' ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <X size={11} style={{ color: '#FF4444' }} />
                            <span style={{ color: '#FF4444', fontSize: '10px' }}>Failed</span>
                          </div>
                        ) : saveStatus.get(msg.ts) === 'saving' ? (
                          <span style={{ color: brand.colors.dim, fontSize: '10px' }}>Saving…</span>
                        ) : (
                          <button
                            onClick={() => openSave(msg)}
                            title="Save to vault"
                            style={{
                              background: 'none', border: 'none', cursor: 'pointer',
                              color: brand.colors.dim, padding: '2px 4px',
                              display: 'flex', alignItems: 'center', gap: '3px',
                              opacity: 0.6, borderRadius: '4px',
                              transition: 'opacity 0.15s, color 0.15s',
                            }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; (e.currentTarget as HTMLButtonElement).style.color = brand.colors.primary; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.6'; (e.currentTarget as HTMLButtonElement).style.color = brand.colors.dim; }}
                          >
                            <Save size={11} />
                            <span style={{ fontSize: '10px' }}>Save</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Inline folder picker */}
                    {saveOpen === msg.ts && (
                      <div style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 6px)',
                        right: 0,
                        background: brand.colors.surface,
                        border: `1px solid ${brand.colors.border}`,
                        borderRadius: '8px',
                        padding: '10px',
                        zIndex: 50,
                        minWidth: '220px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                      }}>
                        <p style={{ color: brand.colors.muted, fontSize: '10px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '8px' }}>
                          Save to vault
                        </p>
                        <div style={{ position: 'relative', marginBottom: '8px' }}>
                          <select
                            value={saveFolder}
                            onChange={e => setSaveFolder(e.target.value as VaultFolder)}
                            style={{
                              width: '100%',
                              background: brand.colors.card,
                              border: `1px solid ${brand.colors.border}`,
                              borderRadius: '6px',
                              padding: '7px 28px 7px 10px',
                              color: brand.colors.text,
                              fontSize: '11px',
                              outline: 'none',
                              appearance: 'none',
                              cursor: 'pointer',
                            }}
                          >
                            {FOLDERS.map(f => (
                              <option key={f.value} value={f.value}>{f.label}</option>
                            ))}
                          </select>
                          <ChevronDown size={11} style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', color: brand.colors.dim, pointerEvents: 'none' }} />
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => saveMessage(msg)}
                            style={{
                              flex: 1, padding: '7px', background: brand.colors.primary,
                              border: 'none', borderRadius: '6px', color: '#000',
                              fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                            }}
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setSaveOpen(null)}
                            style={{
                              padding: '7px 10px', background: 'transparent',
                              border: `1px solid ${brand.colors.border}`, borderRadius: '6px',
                              color: brand.colors.muted, fontSize: '11px', cursor: 'pointer',
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
              {msg.role === 'user' && (
                <div style={{
                  background: `${brand.colors.primary}18`,
                  border: `1px solid ${brand.colors.primary}33`,
                  borderRadius: '12px 0 12px 12px',
                  padding: '14px 18px',
                  maxWidth: '70%',
                }}>
                  <p style={{ color: brand.colors.text, fontSize: '13.5px', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                    {msg.content}
                  </p>
                  <p style={{ color: brand.colors.dim, fontSize: '10px', marginTop: '8px' }}>
                    {new Date(msg.ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ display: 'flex', gap: '12px', alignItems: 'center' }}
          >
            <div style={{
              width: '28px', height: '28px',
              background: brand.colors.primary, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '12px', fontWeight: 700, color: '#000',
            }}>A</div>
            <div style={{
              background: brand.colors.card,
              border: `1px solid ${brand.colors.border}`,
              borderRadius: '0 12px 12px 12px',
              padding: '14px 18px',
              display: 'flex', gap: '8px', alignItems: 'center',
            }}>
              <Loader2 size={14} style={{ color: brand.colors.primary, animation: 'spin 0.8s linear infinite' }} />
              <span style={{ color: brand.colors.muted, fontSize: '13px' }}>
                {activeSkillRef.current ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Zap size={12} style={{ color: brand.colors.primary }} />
                    Running <code style={{ color: brand.colors.primary, fontSize: '12px' }}>/{activeSkillRef.current}</code>…
                  </span>
                ) : 'Thinking…'}
              </span>
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '16px 24px 20px', borderTop: `1px solid ${brand.colors.border}`, background: brand.colors.surface }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKey}
            placeholder="Message the OS or type /skill-name..."
            rows={1}
            style={{
              flex: 1,
              background: brand.colors.card,
              border: `1px solid ${brand.colors.border}`,
              borderRadius: '8px',
              padding: '12px 16px',
              color: brand.colors.text,
              fontSize: '14px',
              resize: 'none',
              outline: 'none',
              lineHeight: 1.5,
              fontFamily: brand.fonts.body,
              overflow: 'hidden',
            }}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            style={{
              width: '44px',
              height: '44px',
              background: input.trim() && !loading ? brand.colors.primary : brand.colors.card,
              border: `1px solid ${input.trim() && !loading ? brand.colors.primary : brand.colors.border}`,
              borderRadius: '8px',
              cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease',
              flexShrink: 0,
            }}
          >
            <Send size={16} style={{ color: input.trim() && !loading ? '#000' : brand.colors.dim }} />
          </motion.button>
        </div>
        <p style={{ color: brand.colors.dim, fontSize: '10px', marginTop: '8px', letterSpacing: '0.05em' }}>
          Enter to send · Shift+Enter for newline · /skill-name to run a skill
        </p>
      </div>
    </div>
  );
}
