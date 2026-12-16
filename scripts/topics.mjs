// Single source of truth for topic priority. Used by validate.mjs and high-yield.mjs.
// score = domain weight x (1 + public reports mentioning it [0-3] + guide sample question [0/1] + guide preparation exercise [0/1])
// Every task statement is in the exam guide, so "presence in task statements" is the entry ticket (the 1).
export const HIGH = 100;
export const MEDIUM = 70;
export const WEIGHTS = { 1: 27, 2: 18, 3: 20, 4: 20, 5: 15 };

const t = (id, title, reports, sample, exercise, traps) => ({ id, domain: Number(id[0]), title, reports, sample, exercise, traps });

export const TOPICS = [
  t('1.1', 'Agentic loops and stop_reason', 'UDE', 0, 1, 'Parsing the assistant text to decide termination; using an iteration cap as the main stop condition.'),
  t('1.2', 'Coordinator-subagent orchestration', 'UDE', 1, 1, 'Decomposition that is too narrow; always running the full pipeline.'),
  t('1.3', 'Subagent invocation, context passing, spawning', 'UDE', 0, 1, 'Assuming subagents inherit the coordinator history; spawning one per turn instead of in parallel.'),
  t('1.4', 'Enforcement and handoff patterns', 'UDE', 1, 1, 'Relying on prompt instructions where ordering must be guaranteed.'),
  t('1.5', 'Agent SDK hooks', 'UDE', 0, 1, 'Asking the model to normalize or police what code can do deterministically.'),
  t('1.6', 'Task decomposition strategies', 'E', 1, 0, 'Fixed pipeline for open-ended investigation, or one giant pass for a large review.'),
  t('1.7', 'Session state, resumption and forking', 'DE', 0, 0, 'Resuming with stale tool results instead of a fresh session with a summary.'),
  t('2.1', 'Tool descriptions and boundaries', 'UDE', 1, 1, 'Adding few-shot examples or routers before fixing thin descriptions.'),
  t('2.2', 'Structured error responses', 'UDE', 0, 1, 'Generic "operation failed"; treating an empty result as a failure or the reverse.'),
  t('2.3', 'Tool distribution and tool_choice', 'DE', 1, 0, 'Giving every agent every tool; confusing "auto", "any" and forced selection.'),
  t('2.4', 'MCP server integration', 'UDE', 0, 1, 'Putting shared servers in user scope; committing secrets instead of ${VAR} expansion.'),
  t('2.5', 'Built-in tools', 'E', 0, 0, 'Glob for content search; reading the whole codebase up front.'),
  t('3.1', 'CLAUDE.md hierarchy and modularity', 'UDE', 0, 1, 'Team rules stored in ~/.claude/CLAUDE.md, invisible to teammates.'),
  t('3.2', 'Custom commands and skills', 'UE', 1, 1, 'Personal vs project location; verbose skills polluting the main context.'),
  t('3.3', 'Path-specific rules', 'E', 1, 1, 'Subdirectory CLAUDE.md for conventions spread across the repository.'),
  t('3.4', 'Plan mode vs direct execution', 'DE', 1, 1, 'Starting to edit when complexity is already stated in the task.'),
  t('3.5', 'Iterative refinement', 'E', 0, 0, 'Rewording prose again instead of giving concrete input/output examples or tests.'),
  t('3.6', 'Claude Code in CI/CD', 'UDE', 1, 0, 'Forgetting -p; letting the generating session review its own code.'),
  t('4.1', 'Explicit criteria and false positives', 'E', 0, 1, '"Be conservative" instead of categorical criteria.'),
  t('4.2', 'Few-shot prompting', 'DE', 0, 1, 'Many near-identical examples; none covering the ambiguous case.'),
  t('4.3', 'Structured output with tools and schemas', 'UDE', 0, 1, 'Believing a valid schema means correct values; required fields that force fabrication.'),
  t('4.4', 'Validation, retry and feedback loops', 'DE', 0, 1, 'Retrying when the information is simply not in the source.'),
  t('4.5', 'Batch processing', 'UDE', 1, 1, 'Using batches for blocking workflows.'),
  t('4.6', 'Multi-instance and multi-pass review', 'E', 1, 1, 'A bigger context window as the fix for attention dilution.'),
  t('5.1', 'Context preservation in long interactions', 'UDE', 0, 1, 'Summarizing away amounts and dates; keeping 40 fields when 5 matter.'),
  t('5.2', 'Escalation and ambiguity resolution', 'UDE', 1, 1, 'Sentiment or self-reported confidence as the escalation trigger.'),
  t('5.3', 'Error propagation across agents', 'DE', 1, 1, 'Swallowing failures as empty success, or killing the whole workflow.'),
  t('5.4', 'Context in large codebase exploration', 'DE', 0, 0, 'Trusting degraded long-session memory instead of scratchpads and subagents.'),
  t('5.5', 'Human review and confidence calibration', 'UDE', 0, 1, 'Aggregate accuracy hiding a bad segment.'),
  t('5.6', 'Provenance and uncertainty', 'DE', 0, 1, 'Picking one of two conflicting figures; losing claim-source links.'),
].map(topic => {
  const score = WEIGHTS[topic.domain] * (1 + topic.reports.length + topic.sample + topic.exercise);
  return { ...topic, score, priority: score >= HIGH ? 'high' : score >= MEDIUM ? 'medium' : 'low' };
});

// Associate (CCAO-F), guide v1.1 of December 2026: 21 skills in 6 domains.
// score = domain weight x (1 + public reports mentioning it [0-3] + guide sample question [0/1])
// Reports: S Serverworks, C CertSafari reviews, Z zawato, U Unicrew, A AWS Builder, R Qiita/Ryuki, N NRI, F note/forestwaterfall, H note/chasoso, E Zenn/ell, K Qiita/kanoshin.
// Reports are about the previous version of the exam and stay vague because of the NDA: matching them to a skill is a judgment call.
export const ASSOCIATE_HIGH = 60;
export const ASSOCIATE_MEDIUM = 45;
export const ASSOCIATE_WEIGHTS = { 1: 15, 2: 20, 3: 15, 4: 18, 5: 15, 6: 17 };

const a = (id, title, reports, sample, traps) => ({ id, domain: Number(id[1]), title, reports, sample, traps });

export const ASSOCIATE = [
  a('A1.1', 'Prompt construction', 'SAC', 0, 'Asking for a "better" text without audience, constraints or source.'),
  a('A1.2', 'Task decomposition and sequencing', 'SA', 0, 'One giant prompt, or stages with no checkpoint between them.'),
  a('A1.3', 'Prompt diagnosis and iteration', 'S', 0, 'Rewording or switching models before finding the missing piece.'),
  a('A2.1', 'Output evaluation and fitness for purpose', 'SAC', 0, 'Taking fluent text as correct text.'),
  a('A2.2', 'Hallucination detection and verification', 'SFC', 1, 'Trusting a citation because it exists, or asking Claude to validate itself.'),
  a('A2.3', 'Review depth and escalation', 'SF', 0, 'Same review for an internal draft and a client deliverable.'),
  a('A2.4', 'Output adaptation and format selection', '', 0, 'Letting the model add up numbers in prose when the result must be exact.'),
  a('A3.1', 'Capability selection', 'SZC', 0, 'Reaching for the most elaborate feature instead of the one the task needs.'),
  a('A3.2', 'Model and effort selection', 'SZU', 0, 'Using the top tier for everything.'),
  a('A3.3', 'Context and memory management', 'SK', 0, 'Pushing on with a degraded chat; thinking that deleting a chat deletes its memories.'),
  a('A4.1', 'End-to-end deliverable workflows', 'SZC', 0, 'Skipping requirements and going straight to the final text.'),
  a('A4.2', 'Delegation and workflow redesign', 'HC', 0, 'Automating irreversible or empathy-heavy steps.'),
  a('A4.3', 'Repeatable workflow design', 'C', 0, 'A workflow that only its author can run.'),
  a('A4.4', 'Capability communication', 'ES', 0, 'Promising full automation, or scaring people away from a good use.'),
  a('A5.1', 'Project configuration', 'SZC', 0, 'Mixing clients in one Project; rules buried in a reference file.'),
  a('A5.2', 'Connector and knowledge management', 'C', 0, 'Connecting or uploading everything "just in case".'),
  a('A5.3', 'Persistent-instruction design', 'SC', 0, 'One-off details inside permanent instructions.'),
  a('A5.4', 'Configuration lifecycle and degradation', 'S', 1, 'Rewriting instructions that did not change.'),
  a('A6.1', 'Use-case appropriateness', 'SRN', 0, 'Yes or no, forgetting "appropriate with safeguards".'),
  a('A6.2', 'Data protection in practice', 'SC', 1, 'Treating incognito or restricted access as anonymization.'),
  a('A6.3', 'Policy, ethics and diligence', 'SRA', 0, 'Training people when the rule does not exist, or writing a rule nobody was taught.'),
].map(topic => {
  const score = ASSOCIATE_WEIGHTS[topic.domain] * (1 + topic.reports.length + topic.sample);
  return { ...topic, score, priority: score >= ASSOCIATE_HIGH ? 'high' : score >= ASSOCIATE_MEDIUM ? 'medium' : 'low' };
});
