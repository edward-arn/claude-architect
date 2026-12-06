import type { DomainContent } from '../types';

const content: DomainContent = {
  domain: 5,
  intro: 'Keeping what matters in context, knowing when to call a human, propagating failures honestly and preserving where information came from.',
  mantra: 'Never lose a number, never hide a failure, never separate a fact from its source.',
  topics: [
    { id: '5.1', title: 'Preserving context in long conversations', priority: 'medium', summary: 'Summaries erase details; keep critical facts apart.', blocks: [
      { layers: [['Case facts (always on top)', 'Order 991 · $129.90 · delivered Mar 2 · wants a refund'], ['Summarized history', 'What was already discussed'], ['Recent turns', 'Full messages'], ['Trimmed tool results', 'Only the relevant fields']], title: 'How to assemble context' },
      { list: ['Progressive summarization turns amounts and dates into vague phrases.', '**Lost in the middle**: the middle of a long text gets less attention. Put a findings summary first and use headers.', 'Long documents first, question last.', 'Tool returns 40 fields and you use 5? Trim before they enter context.', 'Send the history needed: the API does not remember for you.'] },
      { key: 'Context is a budget: the smallest set of high-signal tokens.' },
    ] },
    { id: '5.2', title: 'Escalation and ambiguity', priority: 'medium', summary: 'Escalate on real limits, not on mood or self-reported confidence.', blocks: [
      { tree: [['Customer asks for a human', 'Escalate immediately'], ['Policy gap or exception', 'Escalate'], ['No progress possible', 'Escalate'], ['Frustrated, but the case is simple', 'Acknowledge and resolve; escalate if they insist'], ['Several matching accounts', 'Ask for another identifier']], title: 'Decision tree' },
      { versus: { bad: ['Escalating on negative sentiment', 'Using the confidence the model reports', 'Picking the most recent account'], good: ['Explicit criteria in the system prompt', 'Few-shot of when to escalate or resolve', 'Asking before acting'] } },
    ] },
    { id: '5.3', title: 'Error propagation between agents', priority: 'medium', summary: 'The coordinator needs failure context to decide.', blocks: [
      { code: '{\n  "status": "partial_failure",\n  "failure_type": "timeout",\n  "attempted_query": "AI impact on music industry 2025",\n  "partial_results": ["..."],\n  "alternatives": ["narrow the period", "use an academic index"]\n}', title: 'Structured error from a subagent' },
      { flow: ['Transient failure in the subagent', 'Recover locally', 'Still failing: report context + partials', 'Coordinator decides', 'Report notes the gaps'], title: 'The path of a failure' },
      { trace: [{ who: "coordinator → Agent", body: "{\"subagent\": \"search\", \"prompt\": \"Studies on the impact of AI on the music industry, 2023-2025. Return claim, URL and date.\"}", note: "A complete request: the subagent does not see the coordinator conversation." }, { who: "search subagent", body: "{\n  \"status\": \"partial_failure\",\n  \"failure_type\": \"timeout\",\n  \"attempted_query\": \"AI impact music industry 2023-2025\",\n  \"partial_results\": [{\"claim\": \"...\", \"source_url\": \"https://...\", \"published\": \"2024-06\"}],\n  \"alternatives\": [\"narrow to 2025\", \"use an academic database\"]\n}", note: "It already retried locally. Instead of `[]` as success, it returns what it got and what can be done." }, { who: "coordinator → Agent", body: "{\"subagent\": \"search\", \"prompt\": \"Same research, 2025 only, academic database.\"}", note: "The coordinator **decides** based on the failure type: here, try the alternative." }, { who: "report", body: "\"Coverage: 2025 complete; 2023-2024 partial (timeout in the general search).\"", note: "The gap shows up in the final result. Nobody reads “there are no studies” when the truth is “I could not search everything”." }], title: "A failure travelling through the system" },
      { versus: { bad: ['Returning empty as success', 'Killing the whole workflow for one failure', '"search unavailable" with no details'], good: ['Type, attempt, partials and alternatives', 'Proceed with partial results', 'Note coverage in the report'] } },
    ] },
    { id: '5.4', title: 'Exploring large codebases', priority: 'low', summary: 'Context degrades in long sessions.', blocks: [
      { p: 'Symptom: the agent starts talking about "typical patterns" instead of the classes it found itself.' },
      { table: [['Remedy', 'How it helps'], ['Scratchpad file', 'Findings survive context limits'], ['Subagents', 'Verbose exploration stays out of the main conversation'], ['`/compact`', 'Shrinks history'], ['Summary between phases', 'Injects only the essentials into the next one'], ['State manifest', 'Allows recovery after a crash']] },
      { flow: ['Each agent exports state', 'Coordinator reads the manifest', 'Resumes and injects into prompts'], title: 'Crash recovery' },
    ] },
    { id: '5.5', title: 'Human review and calibration', priority: 'medium', summary: 'A high average can hide a bad segment.', blocks: [
      { table: [['Document type (illustrative)', 'Volume', 'Accuracy'], ['Standard invoices', '90%', '99%'], ['Scanned contracts', '8%', '85%'], ['Handwritten', '2%', '55%'], ['**Weighted average**', '100%', '**97%**']] },
      { list: ['Measure by **document type** and by **field** before automating.', 'Field-level confidence, calibrated with a labeled set.', 'Ongoing stratified sampling of high-confidence items.', 'Prioritize reviewers for low confidence and contradictory sources.'] },
    ] },
    { id: '5.6', title: 'Provenance and uncertainty', priority: 'low', summary: 'Every claim carries source and date through to the final report.', blocks: [
      { code: '{\n  "claim": "Market grew 12%",\n  "source_url": "https://...",\n  "document": "Annual report",\n  "excerpt": "…",\n  "published": "2025-04"\n}', title: 'Claim → source mapping' },
      { list: ['Conflicting numbers: show **both**, with attribution. Never silently pick or average.', 'Dates avoid mistaking change over time for contradiction.', 'Separate well-established findings from contested ones.', 'Format by content: data in tables, news in prose, technical findings in lists.'] },
    ] },
  ],
};
export default content;
