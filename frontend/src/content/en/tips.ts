// Public exam-taker accounts, read on 2026-12-03.
export const tips = {
  note: 'Summary, in our own words, of accounts from people who **say** they took the exam. This cannot be verified, and three of the four sources sell or promote study material. It is not official guidance.',
  items: [
    { title: 'Prioritize agentic architecture', text: 'It is the heaviest domain: give it the largest share of your time.', sources: ['BuildingAI', 'CCAF Training', 'Udacity', 'dev.to'] },
    { title: 'Build, do not only read', text: 'Make small projects: an agent with tools, a configured `CLAUDE.md`, an MCP server, a schema-based extraction.', sources: ['BuildingAI', 'CCAF Training', 'Udacity', 'dev.to'] },
    { title: 'Start with the official guide and docs', text: 'They define what is in scope and what is not.', sources: ['BuildingAI', 'Udacity', 'dev.to'] },
    { title: 'Prefer structural fixes over prompt tweaks', text: 'When there is risk, look for the option with a schema, validation, tool boundary, hook or human approval.', sources: ['Udacity', 'dev.to', 'BuildingAI'] },
    { title: 'Master tool descriptions and errors', text: 'Clear descriptions, structured errors that say whether to retry, and explicit identifiers.', sources: ['BuildingAI', 'CCAF Training', 'dev.to'] },
    { title: 'Understand context management', text: 'Subagents return short summaries, not transcripts; long sessions need summarization.', sources: ['BuildingAI', 'CCAF Training', 'Udacity', 'dev.to'] },
    { title: 'Know Claude Code configuration well', text: '`CLAUDE.md`, plan mode, skills and commands, and non-interactive CI/CD runs.', sources: ['BuildingAI', 'CCAF Training', 'Udacity', 'dev.to'] },
    { title: 'Pick the most reliable, not just one that works', text: 'Several options are usually plausible. Study why the others fail.', sources: ['Udacity', 'CCAF Training', 'dev.to'] },
    { title: 'Manage reading time', text: 'Read the question first, then scan the scenario for constraints.', sources: ['CCAF Training', 'dev.to'] },
    { title: 'Use mock exams to find gaps', text: 'Take them timed near the end and review weak domains; do not memorize questions.', sources: ['BuildingAI', 'CCAF Training', 'Udacity', 'dev.to'] },
  ],
  links: [
    ['BuildingAI', 'https://www.buildingai.in/blog/claude-certified-architect-foundations-prep'],
    ['CCAF Training', 'https://ccaftraining.com/blog-how-i-passed-the-claude-certified-architect-foundations-exam-ccar-f-st.html'],
    ['Udacity', 'https://www.udacity.com/blog/the-claude-certified-architect-exam-explained-by-someone-who-passed-it/'],
    ['dev.to', 'https://dev.to/suraj_khaitan_f893c243958/i-passed-the-claude-certified-architect-foundations-cca-f-exam-my-journey-lessons-and-98j'],
  ] as [string, string][],
};
