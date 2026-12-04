import type { DomainContent } from '../types';

const content: DomainContent = {
  domain: 1,
  intro: 'The heaviest domain. It covers how an agent decides, acts and stops; how several agents cooperate; and when behavior must be guaranteed by code.',
  mantra: 'The model decides what to do. Code guarantees what must never fail.',
  topics: [
    { id: '1.1', title: 'The agentic loop and stop_reason', priority: 'high', summary: 'An agent is a cycle: ask the model, run the tool, return the result, repeat.', blocks: [
      { flow: ['Send `messages` + `tools`', 'Read `stop_reason`', '`tool_use`: run the tools', 'Append `tool_use` and `tool_result` to history'], loop: 'repeat until `end_turn`', title: 'An agent cycle' },
      { p: 'The API is **stateless**: the model only knows what is in `messages`. If the tool result does not come back in history, for the model it never ran.' },
      { table: [['stop_reason', 'Meaning', 'What your code does'], ['`tool_use`', 'Wants to run a tool', 'Run it, return `tool_result`, call again'], ['`end_turn`', 'Finished naturally', 'Deliver the answer'], ['`max_tokens`', 'Output truncated', 'Raise the limit or continue; never run a partial `tool_use`'], ['`stop_sequence`', 'Hit a stop sequence', 'Handle according to the sequence'], ['`pause_turn`', 'Server tool loop paused', 'Send the content back to continue'], ['`refusal`', 'Declined', 'Treat as a refusal, not success'], ['`model_context_window_exceeded`', 'Window overflowed', 'Treat as truncated']] },
      { code: "MessageCreateParams.Builder params = MessageCreateParams.builder()\n        .model(Model.CLAUDE_SONNET_5_5)\n        .maxTokens(4096L)\n        .addTool(lookupOrder)\n        .addUserMessage(question);\n\nwhile (true) {\n    Message response = client.messages().create(params.build());\n    params.addMessage(response); // the assistant turn goes back into history\n\n    if (!response.stopReason().equals(Optional.of(StopReason.TOOL_USE))) {\n        break; // handle end_turn, max_tokens, refusal...\n    }\n    List<ContentBlockParam> results = response.content().stream()\n            .flatMap(block -> block.toolUse().stream())\n            .map(call -> ContentBlockParam.ofToolResult(ToolResultBlockParam.builder()\n                    .toolUseId(call.id())\n                    .content(run(call))\n                    .build()))\n            .toList();\n    params.addUserMessageOfContentBlockParams(results);\n}", title: "Minimal loop in Java (official SDK)" },
      { list: ['Several tools in one turn: **all** `tool_result` blocks go in **one** `user` message, before any text.', 'Tool failed: return the result with `is_error: true`, do not omit it.', 'In the Agent SDK, `max_turns` is a safety net. If it trips, the result is `error_max_turns`: that is **not** success.'] },
      { versus: { bad: ['Looking for "I am done" in the text', 'Stopping because a text block arrived', 'Using an iteration cap as the main stop'], good: ['Decide by `stop_reason`', 'Append every result to history', 'Cap only as protection'] } },
      { key: 'The normal stop comes from `stop_reason`, never from natural language.' },
    ] },
    { id: '1.2', title: 'Coordinator–subagent orchestration', priority: 'high', summary: 'A coordinator splits the work, delegates, merges and reviews.', blocks: [
      { hub: { center: 'Coordinator', spokes: [['Search', 'web research'], ['Analysis', 'reads documents'], ['Synthesis', 'combines findings'], ['Report', 'writes and cites']] }, title: 'Hub-and-spoke architecture' },
      { list: ['All communication goes through the **coordinator**: observability, one place for error handling, control over what each one sees.', 'The coordinator **chooses** which subagents to call based on complexity. A simple question does not need the whole pipeline.', 'Partition scope by subtopic or source type to avoid duplication.', 'Iterative refinement: evaluate the synthesis, find gaps, delegate targeted searches, synthesize again.'] },
      { trap: 'Decomposition that is **too narrow**: "AI in creative industries" becoming only three visual-arts subtasks. The subagents work fine; the error is in what they were asked.' },
      { p: 'Multi-agent uses far more tokens than a chat. It pays off for valuable, parallelizable tasks; it is a poor fit when each step depends on the previous one.' },
      { example: { situation: 'The report is coherent but ignores half of the topic.', answer: 'Review the coordinator decomposition.', why: 'When every subagent does what was asked and coverage is missing, delegation failed.' } },
    ] },
    { id: '1.3', title: 'Invoking subagents and passing context', priority: 'high', summary: 'A subagent starts from zero: it only knows what you write in the request.', blocks: [
      { key: 'Subagents **do not inherit** the coordinator history and share no memory between invocations.' },
      { list: ['Paste into the prompt the earlier findings the subagent needs.', 'Separate **content** from **metadata** (URL, document, page) in a structured format.', 'For parallelism, emit **several calls in the same coordinator response**.', 'Describe goals and quality criteria, not a step-by-step script.', 'A good brief has: objective, output format, tools and sources, boundaries.'] },
      { code: "// Subagent = another call, with its own context and tools\nMessage review = client.messages().create(MessageCreateParams.builder()\n        .model(Model.CLAUDE_SONNET_5_5)\n        .maxTokens(4096L)\n        .system(\"You are a security reviewer. Report file, line and risk.\")\n        .addTool(readFile)   // read-only: least privilege\n        .addTool(searchCode)\n        .addUserMessage(\"Review the payments module. Prior findings: \" + findings)\n        .build());", title: "The subagent concept in Java" },
      { note: "The **Agent SDK has no Java version** (Python and TypeScript only); the code above shows the concept with the Messages API. For the exam, the SDK names matter: each subagent is an `AgentDefinition` with `description`, `prompt` and `tools`, and the tool that invokes it (`Agent`) must be in `allowedTools`." },
      { note: 'Divergence: the exam guide calls the tool `Task` and requires `"Task"` in `allowedTools`. Current docs call it `Agent`. Recognize both names.' },
    ] },
    { id: '1.4', title: 'Enforced workflows and human handoff', priority: 'high', summary: 'If the order is mandatory, use a gate in code, not a request in the prompt.', blocks: [
      { flow: ['`get_customer` verifies identity', 'Code gate: is there a verified ID?', '`process_refund` unlocked'], title: 'Programmatic prerequisite' },
      { versus: { bad: ['"ALWAYS verify first" in the system prompt', 'Few-shot showing the right order', 'Asking the model to state it verified'], good: ['Block the tool until verification passes', 'A hook that denies the call', 'Validation inside the tool itself'] } },
      { p: 'A prompt instruction has a **non-zero** failure rate. When a mistake costs money or security, that is not enough.' },
      { h: 'Requests with several concerns' },
      { p: 'Split each concern, investigate (in parallel when independent) with the shared context, and answer **once**, in a unified way.' },
      { h: 'Handoff to humans' },
      { p: 'The agent on the other side cannot see the conversation. Send a structured summary:' },
      { code: '{\n  "customer_id": "C-4821",\n  "root_cause": "Duplicate charge on order 991",\n  "amount": 129.90,\n  "actions_taken": ["identity verified", "order looked up"],\n  "recommended_action": "Refund the second charge"\n}', title: 'Handoff summary' },
      { tip: 'Ask: "what happens if this fails just once?". If it is an incident, use code. If it is a style preference, use the prompt.' },
    ] },
    { id: '1.5', title: 'Agent SDK hooks', priority: 'high', summary: 'Hooks are code that runs before or after a tool, without depending on the model.', blocks: [
      { flow: ['Model requests the tool', '**PreToolUse**: block or modify', 'Tool runs', '**PostToolUse**: transform the result', 'Model reads the result'], title: 'Where each hook acts' },
      { table: [['Hook', 'Use it to', 'Example'], ['`PreToolUse`', 'Prevent or adjust the call', 'Deny a refund above US$ 500 and require escalation'], ['`PostToolUse`', 'Normalize what comes back', 'Convert Unix timestamps and numeric codes into one format']] },
      { code: "// Code gate: runs before the tool, whatever the prompt says\nToolResultBlockParam execute(ToolUseBlock call, double amount) {\n    if (call.name().equals(\"process_refund\") && amount > 500) {\n        return ToolResultBlockParam.builder()\n                .toolUseId(call.id())\n                .content(\"Above 500: use escalate_to_human\")\n                .isError(true)\n                .build();\n    }\n    return ToolResultBlockParam.builder()\n            .toolUseId(call.id())\n            .content(run(call))\n            .build();\n}", title: "The blocking concept in Java" },
      { note: "This is a gate in **your** loop, not an Agent SDK hook, which does not exist in Java. In the SDK, the equivalent is a `PreToolUse` hook, registered with a `HookMatcher`, returning `permissionDecision: \"deny\"` and `permissionDecisionReason`." },
      { list: ['`updatedInput` **replaces** the whole input: copy the fields that did not change.', 'In `PostToolUse`, `updatedToolOutput` replaces the output and `additionalContext` adds information.', 'The denial reason teaches the model what to do next.'] },
      { key: 'Hook = deterministic. Prompt = probabilistic.' },
    ] },
    { id: '1.6', title: 'Decomposing tasks', priority: 'medium', summary: 'Predictable work becomes a fixed chain; open-ended work needs an adaptive plan.', blocks: [
      { flow: ['Review file by file', 'Cross-file integration pass', 'Final summary'], title: 'Prompt chaining (known steps)' },
      { flow: ['Map the structure', 'Prioritize high-impact areas', 'Run the next subtask', 'Update the plan with what you learned'], loop: 'adapts to each finding', title: 'Dynamic decomposition (investigation)' },
      { table: [['Pattern', 'When to use'], ['Prompt chaining', 'Fixed steps with checks in between'], ['Routing', 'Classify and send to a specialized prompt'], ['Parallelization', 'Independent parts (sectioning) or several attempts (voting)'], ['Orchestrator-workers', 'Subtasks only known at runtime'], ['Evaluator-optimizer', 'Generate, critique and refine with clear criteria']] },
      { tip: 'Start with the simplest solution. Add complexity only when it demonstrably helps.' },
    ] },
    { id: '1.7', title: 'Sessions: resume and fork', priority: 'medium', summary: 'Resume while the context still holds; start fresh with a summary when it is stale.', blocks: [
      { table: [['Action', 'Command', 'When'], ['Resume by name', '`claude --resume auth-audit`', 'Nothing relevant changed'], ['Continue the latest', '`claude --continue`', 'Most recent conversation in the directory'], ['Fork', '`--fork-session` / `fork_session`', 'Compare two approaches from the same analysis'], ['New session + summary', 'new `claude`', 'Tool results became stale']] },
      { flow: ['Shared analysis', 'Fork A: strategy 1', 'Fork B: strategy 2'], title: 'Fork: one starting point, two paths' },
      { trap: 'A fork branches the **conversation**, not the files on disk.' },
      { key: 'When resuming after changes, tell the agent **which files changed** for targeted re-analysis.' },
    ] },
  ],
};
export default content;
