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
