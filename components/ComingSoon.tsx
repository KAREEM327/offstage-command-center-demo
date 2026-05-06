import { brand } from '../lib/brand';

export default function ComingSoon({ view }: { view: string }) {
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: brand.colors.bg }}>
      <div style={{ width: '48px', height: '48px', background: `${brand.colors.primary}22`, border: `1px solid ${brand.colors.primary}44`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
        <span style={{ fontSize: '20px' }}>🚧</span>
      </div>
      <p style={{ color: brand.colors.primary, fontSize: '11px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '12px' }}>
        Coming Next
      </p>
      <p style={{ color: brand.colors.text, fontSize: '24px', fontWeight: 700, fontFamily: brand.fonts.heading, marginBottom: '8px' }}>
        {view}
      </p>
      <p style={{ color: brand.colors.muted, fontSize: '14px' }}>
        Week 2 build — War Room first.
      </p>
    </div>
  );
}
