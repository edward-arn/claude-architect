// Complementary videos (English audio), picked by title and description on 2026-12-04.
// They are NOT official exam material. Embeds were checked with YouTube oEmbed.
export type Video = { id: string; title: string; channel: 'Anthropic' | 'Claude' | 'AI Engineer'; min: number; note?: [pt: string, en: string] };

export const videos: Record<string, Video[]> = {
  '1.1': [
    { id: 'TqC1qOfiVcQ', title: 'Claude Agent SDK [Full Workshop] — Thariq Shihipar, Anthropic', channel: 'AI Engineer', min: 112 },
  ],
  '1.2': [
    { id: 'uhJJgc-0iTQ', title: 'Building more effective AI agents', channel: 'Anthropic', min: 19 },
  ],
  '1.3': [
    { id: 'mWvtOHlZM-I', title: 'Tool, skill, or subagent? Decomposing an agent that outgrew its prompt', channel: 'Claude', min: 45 },
  ],
  '1.4': [
    { id: '1m0huCacWPs', title: 'Claude Code Hooks: Turn "Usually Follows" Into "Cannot Skip"', channel: 'Claude', min: 3 },
  ],
  '1.5': [
    { id: 'IkaPHiMDazM', title: 'Hooks in Claude Code', channel: 'Claude', min: 3, note: ['Mostra hooks do Claude Code; o conceito é o mesmo do tópico, mas não é o Agent SDK.', 'Shows Claude Code hooks; same concept as the topic, but not the Agent SDK.'] },
  ],
  '1.6': [
    { id: 'LP5OCa20Zpg', title: 'Tips for building AI agents', channel: 'Anthropic', min: 18 },
  ],
  '2.1': [
    { id: 'GqHhQGou3sE', title: 'Creating tools that Claude picks', channel: 'Claude', min: 3 },
  ],
  '2.3': [
    { id: 'iX5OdlZnmec', title: 'Strict tool use: Stop rejecting your own calls', channel: 'Claude', min: 5 },
  ],
  '2.4': [
    { id: 'kkBFmwkDzdo', title: 'MCP in Claude Code', channel: 'Claude', min: 4 },
    { id: 'HNzH5Us1Rvg', title: 'MCP 201', channel: 'Anthropic', min: 27 },
  ],
  '3.1': [
    { id: 'O0FGCxkHM-U', title: 'The CLAUDE.md file', channel: 'Claude', min: 3 },
    { id: 'o9-NIQF9tNw', title: 'Writing a CLAUDE.md That Claude Actually Follows', channel: 'Claude', min: 3 },
    { id: 'vlfCjWuv4es', title: 'Rethinking Claude Code Best Practices — Lydia Hallie, Anthropic', channel: 'AI Engineer', min: 18 },
  ],
  '3.2': [
    { id: 'bjdBVZa66oU', title: 'What are skills?', channel: 'Claude', min: 3 },
  ],
  '3.4': [
    { id: 'xJQuF02NAK8', title: 'The Explore → Plan → Code → Commit workflow in Claude Code', channel: 'Claude', min: 3 },
    { id: 'RWH3Z0ROCVc', title: 'Steering Claude Code Through Hours-Long Sessions: Plan Mode, Compact, Rewind, Goals', channel: 'Claude', min: 4 },
  ],
  '3.5': [
    { id: 'mQZB0l-rhxE', title: 'Building verification loops in Claude Code', channel: 'Claude', min: 3 },
  ],
  '3.6': [
    { id: '7u366zBuUTM', title: 'Automate Claude Code with Routines and Headless Mode', channel: 'Claude', min: 3 },
    { id: 'nVGcWczH8fk', title: 'Claude Code on Every Pull Request: Code Review and the GitHub Action', channel: 'Claude', min: 3 },
  ],
  '4.1': [
    { id: 'ysPbXH0LpIE', title: 'Prompting 101 | Code w/ Claude', channel: 'Anthropic', min: 25, note: ['Fundamentos de instruções claras; não é específico sobre falsos positivos.', 'Basics of clear instructions; not specific to false positives.'] },
  ],
  '4.5': [
    { id: 'qpSyAg0_lHY', title: 'Evals in production: CI, batch, and drift', channel: 'Claude', min: 3, note: ['Trata de avaliações; o processamento em lote aparece só em parte.', 'It is about evals; batch processing is only part of it.'] },
  ],
  '5.1': [
    { id: 'eW3oTyfeWZ0', title: 'Context Management in Claude Code', channel: 'Claude', min: 4 },
  ],
};
