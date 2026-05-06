// All skill definitions now live in aios.config.ts.
// This file re-exports in the shape the rest of the app expects.

import { config } from '../aios.config';

export interface SkillConfig {
  prompt: string;
  maxTokens: number;
  autoSave?: { folder: string };
}

// Build a lookup map from the config skills array
export const SKILLS: Record<string, SkillConfig> = Object.fromEntries(
  config.skills.map(s => [
    s.id,
    {
      prompt:    s.prompt,
      maxTokens: s.maxTokens,
      ...(s.autoSave ? { autoSave: s.autoSave } : {}),
    },
  ])
);

export function getSkillPrompt(skillId: string): SkillConfig | null {
  return SKILLS[skillId] ?? null;
}
