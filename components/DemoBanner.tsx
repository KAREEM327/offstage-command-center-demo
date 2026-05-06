'use client';

export default function DemoBanner() {
  return (
    <div style={{
      background: 'linear-gradient(90deg, rgba(0,212,255,0.1), rgba(204,68,255,0.1))',
      borderBottom: '1px solid rgba(0,212,255,0.25)',
      padding: '10px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      fontSize: '12px',
      color: '#00D4FF',
      letterSpacing: '0.05em',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
    }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{
          background: 'rgba(0,212,255,0.15)',
          border: '1px solid rgba(0,212,255,0.4)',
          borderRadius: '3px',
          padding: '2px 7px',
          fontSize: '10px',
          fontWeight: 700,
          letterSpacing: '0.1em',
        }}>
          DEMO
        </span>
        <span style={{ color: '#7A8FAA' }}>
          Live preview of the{' '}
          <span style={{ color: '#FFFFFF', fontWeight: 600 }}>Offstage Command Center</span>
          {' '}— all AI features are fully functional.
        </span>
      </span>
      <a
        href="https://offstage.ai"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          color: '#00D4FF',
          textDecoration: 'none',
          border: '1px solid rgba(0,212,255,0.35)',
          padding: '5px 14px',
          borderRadius: '4px',
          fontWeight: 600,
          fontSize: '12px',
          transition: 'all 0.15s ease',
          whiteSpace: 'nowrap',
        }}
      >
        Get Your Own →
      </a>
    </div>
  );
}
