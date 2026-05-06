'use client';

import { brand } from '../lib/brand';
import { Zap, LayoutDashboard, Kanban, BarChart2, GitBranch, Settings, Bot } from 'lucide-react';

const nav = [
  { id: 'warroom',  label: 'War Room',        icon: Zap },
  { id: 'mission',  label: 'Mission Control',  icon: LayoutDashboard },
  { id: 'kanban',   label: 'Kanban',           icon: Kanban },
  { id: 'analytics',label: 'Analytics',        icon: BarChart2 },
  { id: 'graph',    label: 'Graph View',       icon: GitBranch },
  { id: 'hermes',   label: 'Hermes',           icon: Bot },
];

interface SidebarProps {
  active: string;
  setActive: (id: string) => void;
}

export default function Sidebar({ active, setActive }: SidebarProps) {
  return (
    <aside style={{
      width: '220px',
      minWidth: '220px',
      background: brand.colors.surface,
      borderRight: `1px solid ${brand.colors.border}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 40,
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 24px', borderBottom: `1px solid ${brand.colors.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '8px', height: '8px', background: brand.colors.primary, borderRadius: '50%' }} />
          <span style={{ color: brand.colors.text, fontSize: '13px', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            Aimlight OS
          </span>
        </div>
        <p style={{ color: brand.colors.muted, fontSize: '10px', letterSpacing: '0.1em', marginTop: '6px', paddingLeft: '18px' }}>
          Offstage Consultants
        </p>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px' }}>
        {nav.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => setActive(id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '11px 14px',
                marginBottom: '4px',
                background: isActive ? `${brand.colors.primary}18` : 'transparent',
                border: 'none',
                borderLeft: isActive ? `2px solid ${brand.colors.primary}` : '2px solid transparent',
                borderRadius: '0 6px 6px 0',
                cursor: 'pointer',
                color: isActive ? brand.colors.primary : brand.colors.muted,
                fontSize: '13px',
                fontWeight: isActive ? 600 : 400,
                letterSpacing: '0.02em',
                textAlign: 'left',
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={15} />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Settings */}
      <div style={{ padding: '16px 12px', borderTop: `1px solid ${brand.colors.border}` }}>
        <button style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '11px 14px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: brand.colors.dim,
          fontSize: '13px',
        }}>
          <Settings size={15} />
          Settings
        </button>
      </div>
    </aside>
  );
}
