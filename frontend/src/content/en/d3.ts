import type { DomainContent } from '../types';

const content: DomainContent = {
  domain: 3,
  intro: 'How to configure Claude Code for a team: memory, commands, skills, path rules, plan mode and CI/CD.',
  mantra: 'Team things go in the repository; your things go in your home directory.',
  topics: [
    { id: '3.1', title: 'The CLAUDE.md hierarchy', priority: 'high', summary: 'Memory levels have different reach.', blocks: [
      { layers: [['User: `~/.claude/CLAUDE.md`', 'Only you. Not in git.'], ['Project: `CLAUDE.md` or `.claude/CLAUDE.md`', 'Whole team, versioned.'], ['Directory: `folder/CLAUDE.md`', 'Loaded when Claude reads or edits files there.']], title: 'From broadest to most specific' },
      { code: 'proj/\n├── CLAUDE.md              # loads at start\n├── .claude/\n│   └── rules/\n│       ├── testing.md\n│       └── api-conventions.md\n└── packages/billing/\n    └── CLAUDE.md          # loads on demand', title: 'A project layout' },
      { code: '# CLAUDE.md\nSee @README.md for the overview.\n@docs/testing-standards.md\n@docs/security.md', title: 'Importing with @' },
      { list: ['`@import` **organizes** but saves no context: the content is loaded.', 'Large file: split it into `.claude/rules/`.', '`/memory` shows which files were loaded: use it to diagnose.'] },
      { table: [['The need is…', 'Mechanism', 'Loads when'], ['To apply to any task in the project', '`CLAUDE.md`', 'Always, at startup'], ['To apply to a file type across folders', '`.claude/rules/` with `paths`', 'Working with matching files'], ['To apply to one folder, with a local owner', 'The folder\'s `CLAUDE.md`', 'Reading files in it'], ['To follow a step-by-step now and then', 'Skill', 'When relevant or invoked'], ['To run something each time an event occurs', 'Hook', 'On the event, by code'], ['To block an action', '`deny` permission or `PreToolUse` hook', 'Before the action']] },
      { key: '**Always, where, when, must.** Always → `CLAUDE.md`. Where → rules. When → skill. Must → hook or permission.' },
      { trap: '`CLAUDE.md`, rules and skills are **context**: they guide, but the model may slip. If the question says "guarantee", "prevent" or "must never", the answer is a hook or a permission. And splitting the file with `@import` organizes it but does not save context.' },
    ] },
    { id: '3.2', title: 'Commands and skills', priority: 'high', summary: 'Reusable workflows, invoked when needed.', blocks: [
      { table: [['Location', 'Reach'], ['`.claude/commands/` and `.claude/skills/`', 'Project (shared through git)'], ['`~/.claude/commands/` and `~/.claude/skills/`', 'Personal']] },
      { code: '---\ndescription: Maps an unfamiliar module and returns a summary\ncontext: fork\nallowed-tools: Read, Grep, Glob\nargument-hint: [module-path]\n---\nExplore $ARGUMENTS and return: responsibilities,\ndependencies and risk points.', title: '.claude/skills/map-module/SKILL.md' },
      { table: [['Frontmatter', 'Effect'], ['`context: fork`', 'Runs in an isolated subagent; verbose output does not pollute the conversation'], ['`argument-hint`', 'Hint of expected parameters'], ['`allowed-tools`', 'See the note below']] },
      { note: 'Important divergence: the exam guide describes `allowed-tools` as **restricting** tools. Current docs say it only **pre-approves**; use `disallowed-tools` to remove them. Commands have also been merged into skills.' },
      { versus: { bad: ['A rare procedure inside `CLAUDE.md`', 'A personal variant with the same name as the team skill'], good: ['`CLAUDE.md`: standards that always apply', 'Skill: on-demand task workflow'] } },
    ] },
    { id: '3.3', title: 'Path-specific rules', priority: 'medium', summary: 'Rules that enter context only when matching files are touched.', blocks: [
      { code: '---\npaths:\n  - "**/*.test.tsx"\n  - "**/*.test.ts"\n---\n- Use Testing Library.\n- One behavior per test.\n- Use the fixtures in test/fixtures.', title: '.claude/rules/testing.md' },
      { table: [['Situation', 'Choice'], ['Convention for a file type spread around', 'Rule with `paths` (glob)'], ['Convention for a single folder', 'A folder `CLAUDE.md` also works'], ['Always applies', 'Rule without `paths`, or `CLAUDE.md`']] },
      { trap: 'Activation is by **file touched**, not by the topic of the question.' },
      { key: 'Less irrelevant context, fewer tokens, the right rules at the right time.' },
    ] },
    { id: '3.4', title: 'Plan mode vs direct execution', priority: 'high', summary: 'Plan when there is design uncertainty; execute when the change is clear.', blocks: [
      { tree: [['Many files, architecture decisions or several approaches', 'Plan mode'], ['Small, well-defined change (bug with a clear stack trace)', 'Direct execution'], ['Very verbose discovery', 'Explore subagent'], ['Plan approved', 'Execute the implementation']], title: 'How to decide' },
      { p: 'In plan mode Claude explores and proposes **without changing files**. Enable it with `Shift+Tab`, `/plan` or `claude --permission-mode plan`.' },
      { trap: '"Start directly and plan if it gets complicated" is wrong when the question **already states** the complexity (e.g. a library used in 45 files).' },
    ] },
    { id: '3.5', title: 'Iterative refinement', priority: 'low', summary: 'Give concrete signals instead of rewriting the same description.', blocks: [
      { table: [['Technique', 'When'], ['2–3 input → output examples', 'Prose is interpreted differently each time'], ['Tests first', 'There is verifiable behavior; feed back the failures'], ['Interview pattern', 'New domain: ask Claude to question you before implementing'], ['One message with everything', 'Problems that **interact**'], ['One at a time', '**Independent** problems']] },
      { code: 'Convert dates like this:\n  "3 Jan 2026"  -> "2026-01-03"\n  "03/01/26"    -> "2026-01-03"\n  ""            -> null', title: 'A concrete example beats a description' },
    ] },
    { id: '3.6', title: 'Claude Code in CI/CD', priority: 'high', summary: 'Run non-interactively, with machine-readable output and an independent reviewer.', blocks: [
      { code: 'claude -p "Review the diff for security flaws" \\\n  --output-format json \\\n  --json-schema "$(cat schema.json)" \\\n  --allowedTools "Bash(git diff *)" "Read"', title: 'Pipeline step' },
      { flow: ['Pull request', '`claude -p` in a clean session', 'Validated JSON (`structured_output`)', 'Inline comments on the PR'], title: 'Automated review' },
      { list: ['Without `-p` the job **hangs** waiting for typing.', 'The code author reviews it poorly: use an **independent instance**.', 'On new commits, send prior findings and ask only for new or unresolved ones.', 'For tests: provide the existing ones and document standards and fixtures in `CLAUDE.md`.'] },
      { trap: 'Invented options show up as distractors, for example `CLAUDE_HEADLESS=true` or `--batch`.' },
    ] },
  ],
};
export default content;
