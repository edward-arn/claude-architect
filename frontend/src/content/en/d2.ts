import type { DomainContent } from '../types';

const content: DomainContent = {
  domain: 2,
  intro: 'How to design tools the model picks correctly, that fail usefully and that are configured properly through MCP.',
  mantra: 'Clear description, informative error, few tools per role.',
  topics: [
    { id: '2.1', title: 'Tool descriptions and boundaries', priority: 'high', summary: 'The description is the main criterion the model uses to choose a tool.', blocks: [
      { versus: { bad: ['`"Retrieves customer information"`', 'Two tools with nearly identical descriptions', 'A parameter named `data`'], good: ['What it does, when to use it and when **not** to', 'Input formats, examples and edge cases', 'Unambiguous parameters (`order_id`)'] } },
      { diff: { variants: [{ label: "JSON", bad: "{\n  \"name\": \"get_info\",\n  \"description\": \"Retrieves information\",\n  \"input_schema\": {\n    \"type\": \"object\",\n    \"properties\": {\"data\": {\"type\": \"string\"}}\n  }\n}", good: "{\n  \"name\": \"lookup_order\",\n  \"description\": \"Looks up an order by number (format #12345). Use for status, items and delivery of an order. Do NOT use for account data: use get_customer. Returns status, items, dates and amount.\",\n  \"input_schema\": {\n    \"type\": \"object\",\n    \"properties\": {\"order_id\": {\"type\": \"string\", \"description\": \"e.g. #12345\"}},\n    \"required\": [\"order_id\"]\n  }\n}" }], note: "The “before” says neither what the tool does, when to use it, nor what `data` is. The “after” states the purpose, when **not** to use it (and what to use instead), the input format and what comes back." }, title: "Tool definition: vague or complete" },
      { table: [['Problem', 'Fix'], ['Two overlapping tools', 'Rename and redescribe (`analyze_content` → `extract_web_results`)'], ['Generic tool with `mode`', 'Split into specific tools'], ['Three calls always chained', 'Consolidate (`schedule_event`)'], ['Many services with `search`', 'Namespacing: `jira_issues_search`'], ['Choice biased by a keyword', 'Review the system prompt']] },
      { tip: 'For "what is the most effective **first step**?" about wrong tool selection, improve the description before few-shot, routers or merging.' },
    ] },
    { id: '2.2', title: 'Structured errors in MCP', priority: 'medium', summary: 'An error should say what happened, whether to retry and what to do.', blocks: [
      { table: [['Category', 'Example', 'Retry?', 'Reaction'], ['transient', 'timeout, service down', 'Yes', 'Try again'], ['validation', 'wrong date format', 'After fixing', 'Adjust the input'], ['business', 'outside return window', 'No', 'Explain to the customer'], ['permission', 'no access', 'No', 'Escalate']] },
      { code: '{\n  "isError": true,\n  "content": [{"type": "text", "text": "{\\"errorCategory\\": \\"business\\", \\"isRetryable\\": false, \\"message\\": \\"Order is past the 30-day window.\\"}"}]\n}', title: 'Error result from an MCP tool' },
      { h: 'Two channels in MCP' },
      { list: ['**Protocol error** (JSON-RPC): unknown tool, malformed request.', '**Execution error** (`isError: true`): API failure, invalid input, business rule. The model sees it and can correct itself.'] },
      { versus: { bad: ['"Operation failed" for everything', 'An error when a search found nothing', 'An empty list when access failed'], good: ['Category + `isRetryable` + message', 'Success with an empty list', 'Recover transient failures locally'] } },
      { key: '"I looked and there is nothing" is an answer. "I could not look" is a failure.' },
    ] },
    { id: '2.3', title: 'Tool distribution and tool_choice', priority: 'medium', summary: 'Each agent gets only what it needs; tool_choice controls whether and which tool is called.', blocks: [
      { table: [['`tool_choice`', 'Behavior', 'Use'], ['`{"type": "auto"}`', 'May reply in text', 'Normal conversation (default with tools)'], ['`{"type": "any"}`', 'Must call some tool', 'Guaranteed structured output, unknown type'], ['`{"type": "tool", "name": "x"}`', 'Must call `x`', 'Force the first step, then back to `auto`'], ['`{"type": "none"}`', 'No calls', 'Text only']] },
      { note: 'Current docs say `any` and `tool` are rejected with manual extended thinking and by some newer models. The guide treats them as available.' },
      { list: ['Too many tools (18 instead of 4–5) degrade selection.', 'An agent holding a tool outside its role tends to misuse it.', 'Replace generic tools with constrained ones: `fetch_url` → `load_document` that validates the URL.', 'Controlled exception: give synthesis a `verify_fact` for simple frequent cases; complex ones go through the coordinator.'] },
      { key: 'Least privilege: what the role needs and nothing more.' },
    ] },
    { id: '2.4', title: 'Integrating MCP servers', priority: 'medium', summary: 'The right scope for each server and secrets outside the repository.', blocks: [
      { layers: [['Project: `.mcp.json`', 'Versioned; applies to the team. Each person approves on first use.'], ['User: `~/.claude.json`', 'Personal, across all your projects.'], ['Local: `~/.claude.json` (per project)', 'Default scope; only you, only in this project.']], title: 'Configuration scopes' },
      { code: '{\n  "mcpServers": {\n    "issues": {\n      "type": "http",\n      "url": "${ISSUES_URL:-https://issues.example.com/mcp}",\n      "headers": {"Authorization": "Bearer ${ISSUES_TOKEN}"}\n    }\n  }\n}', title: '.mcp.json with environment variables' },
      { table: [['MCP primitive', 'Controlled by', 'Purpose'], ['Tools', 'Model', 'Perform actions'], ['Resources', 'Application', 'Expose content and catalogs (docs, schemas, issues)'], ['Prompts', 'User', 'Request templates, usually as commands']] },
      { list: ['Tools from all servers are available at the same time.', 'Common integration (Jira, GitHub): use an existing server. Build your own only for team-specific workflows.', 'If the agent prefers `Grep` over your MCP tool, enrich its description.'] },
      { table: [['MCP primitive', 'Who controls it', 'Use it for', 'Example'], ['**Tool**', 'The model decides to call it', 'Actions and queries with parameters', '`process_refund`, `run_query`'], ['**Resource**', 'The application reads it into the context', 'Reference data to read', 'Database schema, document catalog, policy'], ['**Prompt**', 'The person triggers it', 'Ready-made request templates', '`/review-contract`']] },
      { tree: [['Does it have a side effect?', 'Tool'], ['Does the model choose filters or parameters?', 'Tool'], ['Is it content to read that the app may load?', 'Resource'], ['Is it a template the person picks from a menu?', 'Prompt']], title: 'Tool, resource or prompt?' },
      { tip: 'Does the agent make several `list_*` and `describe_*` calls before working? Publish the catalog or the schema as a **resource**: it sees the map without exploring, and the action remains a tool.' },
      { note: '`${VAR}` in `.mcp.json` is read from the environment that runs it. Works on your machine and fails in CI? The secret is missing in CI; do not commit the token.' },
    ] },
    { id: '2.5', title: 'Built-in tools', priority: 'low', summary: 'Know which to use: search content, find files, read, edit.', blocks: [
      { table: [['Tool', 'Purpose', 'Example'], ['`Grep`', 'Search **inside** files', 'Who calls `chargeCard`?'], ['`Glob`', 'Find by **name/path**', '`**/*.test.tsx`'], ['`Read`', 'Read a file', 'Follow an import'], ['`Write`', 'Create or overwrite', 'New file'], ['`Edit`', 'Targeted change by **unique** text', 'Replace a snippet'], ['`Bash`', 'Commands', 'Run tests']] },
      { flow: ['`Grep` finds entry points', '`Read` follows imports', '`Grep` traces exported names'], title: 'Exploring an unfamiliar codebase' },
      { tip: '`Edit` failed on repeated text? Add more context to make it unique; with no unique anchor, use `Read` + `Write`.' },
      { trap: 'Reading the whole repository at once fills the context for nothing.' },
    ] },
  ],
};
export default content;
