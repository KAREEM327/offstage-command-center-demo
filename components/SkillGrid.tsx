'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { brand, skills } from '../lib/brand';

interface SkillGridProps {
  onSkillClick: (skillId: string, label: string) => void;
  domain: string;
}

export default function SkillGrid({ onSkillClick, domain }: SkillGridProps) {
  const visible = skills.filter(s => s.domains.includes(domain));

  return (
    <div>
      <p style={{ color: brand.colors.muted, fontSize: '10px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '14px' }}>
        Quick Skills
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        <AnimatePresence mode="popLayout">
          {visible.map((skill, i) => (
            <motion.button
              key={skill.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ delay: i * 0.03, duration: 0.18 }}
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSkillClick(skill.id, skill.label)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                padding: skill.meta ? '9px 18px' : '8px 14px',
                background: skill.meta ? brand.colors.primary : brand.colors.card,
                border: skill.meta ? 'none' : `1px solid ${brand.colors.border}`,
                borderRadius: '6px',
                cursor: 'pointer',
                color: skill.meta ? '#000' : brand.colors.text,
                fontSize: '12px',
                fontWeight: skill.meta ? 700 : 500,
                letterSpacing: skill.meta ? '0.05em' : '0.02em',
                transition: 'all 0.15s ease',
                boxShadow: skill.meta ? `0 0 20px ${brand.colors.primary}44` : 'none',
              }}
            >
              <span style={{ fontSize: '13px' }}>{skill.icon}</span>
              {skill.label}
              {skill.meta && <span style={{ fontSize: '10px', opacity: 0.7 }}>META</span>}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
