import type { Block } from '../types';

export const overview: { title: string; blocks: Block[] }[] = [
  { title: 'The exam on one page', blocks: [
    { table: [['Item', 'Detail'], ['Code', 'CCAR-F'], ['Questions', '60 (multiple choice and multiple response)'], ['Time', '120 minutes (about 2 min per question)'], ['Scenarios', '4 drawn from 6'], ['Passing', '720 on a 100–1000 scale'], ['Validity', '12 months'], ['Fee', 'US$ 125'], ['Delivery', 'Proctored, via Pearson VUE']] },
    { note: 'Checked against exam guide v1.1 (November 2026): domains, weights, scenarios and sample questions are the same as in v1.0. Logistics changed: registration through the Partner Academy, which leads to Pearson; reschedule or cancel up to 1 hour before (online) or 48 hours before (test center); the name in your profile can be corrected just once; smart glasses are prohibited. Confirm in your account before booking.' },
  ] },
  { title: 'How to answer: 7 golden rules', blocks: [
    { list: ['**Mandatory guarantee** (money, security) → hook or code gate, not a prompt.', '**"First step"** → the proportionate, cheap fix (description, explicit criterion), not new infrastructure.', 'Attack the **root cause** shown by the logs in the question.', 'Distrust **sentiment** and **self-confidence** as criteria.', 'A **bigger window** does not fix diluted attention.', 'Failures must be **visible and structured**.', 'Options with odd flags or variables are usually **invented**.'] },
    { example: { situation: 'Several options look technically possible.', answer: 'Pick the one most reliable in production and proportionate to the problem.', why: 'The exam measures architectural judgment, not memorization.' } },
  ] },
  { title: 'Suggested study plan', blocks: [
    { flow: ['Read the overview', 'Domain 1 (27%)', 'Domains 3 and 4 (20% each)', 'Domain 2 (18%)', 'Domain 5 (15%)', 'Practice exams and mistake review', 'Timed Exam mode'], title: 'Order by weight' },
    { tip: 'Practice for real: build an agent with tools, a `CLAUDE.md` with rules, a skill with `context: fork`, an MCP server and an extraction with a schema and batch.' },
  ] },
  { title: 'What is NOT on the exam', blocks: [
    { list: ['Fine-tuning and model training', 'Authentication, billing and account management', 'MCP server hosting and specific clouds', 'Model internals, RLHF, Constitutional AI', 'Embeddings and vector databases', 'Computer use and vision', 'Streaming / SSE', 'Rate limits and pricing math', 'Prompt caching and tokenization details'] },
  ] },
];

export const scenarios: { name: string; story: string; tools: string; domains: number[]; focus: string[] }[] = [
  { name: 'Customer Support Resolution Agent', story: 'Support agent for returns, billing and accounts, targeting 80% or more first-contact resolution.', tools: '`get_customer`, `lookup_order`, `process_refund`, `escalate_to_human`', domains: [1, 2, 5], focus: ['Verify identity before acting', 'Escalation criteria', 'Structured errors'] },
  { name: 'Code Generation with Claude Code', story: 'A team uses Claude Code to generate, refactor, debug and document.', tools: '`CLAUDE.md`, commands, skills, plan mode', domains: [3, 5], focus: ['Configuration hierarchy', 'Plan mode', 'Path rules'] },
  { name: 'Multi-Agent Research System', story: 'A coordinator delegates search, analysis, synthesis and cited reporting.', tools: 'Subagents and research tools', domains: [1, 2, 5], focus: ['Decomposition', 'Explicit context', 'Provenance and errors'] },
  { name: 'Developer Productivity with Claude', story: 'Tools to explore unfamiliar code and automate tasks.', tools: '`Read`, `Write`, `Bash`, `Grep`, `Glob`, MCP', domains: [2, 3, 1], focus: ['Tool selection', 'MCP', 'Context in large codebases'] },
  { name: 'Claude Code for Continuous Integration', story: 'Code review, test generation and feedback on pull requests.', tools: '`-p`, `--output-format json`, `--json-schema`', domains: [3, 4], focus: ['Non-interactive runs', 'False positives', 'Independent reviewer'] },
  { name: 'Structured Data Extraction', story: 'Extract data from documents, validate with JSON Schema and integrate downstream.', tools: 'Tool use, schemas, Batch API', domains: [4, 5], focus: ['Nullable fields', 'Validation and retry', 'Human review'] },
];

export const glossary: [string, string][] = [
  ['Agentic loop', 'Cycle of request → run tool → return result → repeat.'],
  ['AgentDefinition', 'Subagent configuration: description, prompt, tools.'],
  ['allowedTools', 'Pre-approved tools in the Agent SDK.'],
  ['Case facts', 'Persistent block of transactional facts, kept out of summaries.'],
  ['CLAUDE.md', 'Memory/instruction file loaded by Claude Code.'],
  ['context: fork', 'Runs a skill in an isolated subagent.'],
  ['custom_id', 'Identifier that matches request and response in a batch.'],
  ['Few-shot', 'Examples in the prompt showing format and judgment.'],
  ['fork_session', 'Creates a branch of the conversation.'],
  ['Hook', 'Code run on agent events (PreToolUse, PostToolUse).'],
  ['Hub-and-spoke', 'Coordinator in the middle; subagents only talk to it.'],
  ['isError', 'MCP flag for a tool execution failure.'],
  ['Lost in the middle', 'Information in the middle of long contexts gets less attention.'],
  ['MCP', 'Model Context Protocol: standard to connect tools, resources and prompts.'],
  ['Plan mode', 'Explores and proposes without changing files.'],
  ['Prompt chaining', 'Fixed sequence of calls, each using the previous one.'],
  ['Provenance', 'Trail of where each claim came from.'],
  ['Resource (MCP)', 'Content exposed by a server, such as a catalog.'],
  ['stop_reason', 'Why the model stopped; drives the loop.'],
  ['Strict tool use', 'Guarantees tool input follows the schema.'],
  ['Subagent', 'Delegated agent with its own context.'],
  ['tool_choice', 'Controls whether and which tool the model calls.'],
];
