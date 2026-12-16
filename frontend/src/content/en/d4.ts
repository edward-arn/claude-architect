import type { DomainContent } from '../types';

const content: DomainContent = {
  domain: 4,
  intro: 'Precise prompts, schema-compliant output, validation, batch processing and multi-pass review.',
  mantra: 'A schema guarantees shape; only validation guarantees meaning.',
  topics: [
    { id: '4.1', title: 'Explicit criteria and false positives', priority: 'low', summary: 'Say exactly what to report and what to ignore.', blocks: [
      { versus: { bad: ['"Be conservative"', '"Only report if highly confident"', '"Check that comments are accurate"'], good: ['"Report bugs and security; skip style"', 'Severity defined with a code example', '"Flag only when the comment contradicts the code"'] } },
      { p: 'One category full of false positives destroys trust in **all** of them. Disable it temporarily while improving the criteria.' },
      { tip: 'A clear prompt says what to do, why, and how to recognize a case.' },
    ] },
    { id: '4.2', title: 'Few-shot', priority: 'medium', summary: 'A few well-chosen examples teach format and judgment.', blocks: [
      { list: ['The most effective technique when detailed instructions still give inconsistent results.', 'Focus on **ambiguous** cases and explain why one action beat the other.', 'Vary the examples: different document structures, a missing field.', 'Also show what is **not** a problem.'] },
      { code: '<examples>\n  <example>\n    <input>"The headset arrived broken, I want another"</input>\n    <reasoning>Defective on arrival, clear policy.</reasoning>\n    <action>start_replacement</action>\n  </example>\n  <example>\n    <input>"It stopped working after 8 months"</input>\n    <reasoning>Not a return: past the window, it is warranty.</reasoning>\n    <action>open_warranty_claim</action>\n  </example>\n</examples>', title: 'Examples delimited with XML' },
      { note: 'The guide mentions 2–4 examples; current docs suggest 3–5. What matters: few, relevant and diverse.' },
    ] },
    { id: '4.3', title: 'Structured output with schemas', priority: 'high', summary: 'Use tool use with JSON Schema (or structured outputs) to guarantee shape.', blocks: [
      { diff: { variants: [{ label: "JSON", bad: "{\n  \"name\": \"record_invoice\",\n  \"input_schema\": {\n    \"type\": \"object\",\n    \"properties\": {\n      \"invoice_number\": {\"type\": \"string\"},\n      \"due_date\": {\"type\": \"string\"},\n      \"category\": {\"type\": \"string\"}\n    },\n    \"required\": [\"invoice_number\", \"due_date\", \"category\"]\n  }\n}", good: "{\n  \"name\": \"record_invoice\",\n  \"strict\": true,\n  \"input_schema\": {\n    \"type\": \"object\",\n    \"additionalProperties\": false,\n    \"properties\": {\n      \"invoice_number\": {\"type\": \"string\"},\n      \"due_date\": {\"type\": [\"string\", \"null\"]},\n      \"category\": {\"type\": \"string\",\n                   \"enum\": [\"goods\", \"services\", \"other\", \"unclear\"]},\n      \"category_detail\": {\"type\": [\"string\", \"null\"]}\n    },\n    \"required\": [\"invoice_number\", \"due_date\", \"category\", \"category_detail\"]\n  }\n}" }], note: "In the “before”, a receipt with no due date **forces** the model to write a date, and `category` accepts any text. In the “after”, `null` is a valid answer for what is not there, the `enum` closes the categories (with `other` and `unclear` as a way out) and `strict` makes the input follow the schema." }, title: "A field that may be missing: required (forces invention) or nullable" },
      { table: [['Guarantees', 'Does NOT guarantee'], ['Valid JSON and correct types', 'That line items add up to the total'], ['Required fields present', 'That a value is in the right field'], ['Values within the enum', 'That the data actually exists in the document']] },
      { list: ['A field that may not exist: **nullable/optional**, so the model does not invent it.', '`"other"` + detail field for new categories; `"unclear"` for ambiguous cases.', 'A refusal or `max_tokens` can still break the format.', 'Current alternative without a tool: `output_config.format` with `json_schema`.'] },
      { key: 'A schema removes syntax errors. Semantic errors need your own validation.' },
    ] },
    { id: '4.4', title: 'Validation, retry and feedback', priority: 'medium', summary: 'Retry with the specific error, and know when retrying is useless.', blocks: [
      { flow: ['Extract', 'Validate (schema + rules)', 'Failed? resend document + output + error', 'Passed: continue'], loop: 'a few attempts', title: 'Validation loop' },
      { tree: [['Format or structure error', 'Retry with the error message'], ['Information is not in the document', 'Do not retry: mark absent or human review'], ['Contradictory source', 'Flag `conflict_detected`']], title: 'Is it worth retrying?' },
      { list: ['`calculated_total` next to `stated_total` reveals inconsistencies.', '`detected_pattern` on each finding lets you measure what causes false positives.'] },
      { table: [['Sign', 'Cause', 'Fix'], ['`stop_reason: "max_tokens"` and cut-off JSON', 'The output does not fit', 'Split the task, merge and check the count'], ['Complete JSON, wrong field', 'Content error', 'Retry with the specific error'], ['Missing field because the source lacks it', 'Nothing to extract', 'Nullable field; do not retry'], ['Invalid JSON with no cut', 'Format requested in prose alone', 'Tool use or structured outputs']] },
      { trap: 'Truncated output is not solved by repeating the same request or by closing brackets in code. Check `stop_reason` **before** touching the prompt.' },
    ] },
    { id: '4.5', title: 'Batch processing (Message Batches)', priority: 'high', summary: 'Half the price in exchange for asynchronous responses.', blocks: [
      { table: [['Feature', 'Value'], ['Discount', '50%'], ['Window', 'up to 24 h, no latency guarantee'], ['Correlation', '`custom_id` (order is not guaranteed)'], ['Results', '`succeeded`, `errored`, `canceled`, `expired`'], ['Limitation', 'No client-side tool loop within one request']] },
      { tabs: [{ label: "Java", code: "BatchCreateParams.Builder batch = BatchCreateParams.builder();\nfor (Document doc : documents) {\n    batch.addRequest(BatchCreateParams.Request.builder()\n            .customId(\"doc-\" + doc.id())\n            .params(BatchCreateParams.Request.Params.builder()\n                    .model(Model.CLAUDE_SONNET_5_5)\n                    .maxTokens(1024L)\n                    .addUserMessage(doc.text())\n                    .build())\n            .build());\n}\nMessageBatch created = client.messages().batches().create(batch.build());" }, { label: "Python", code: "batch = client.messages.batches.create(\n    requests=[\n        {\n            \"custom_id\": f\"doc-{doc.id}\",  # this is how you match the answer\n            \"params\": {\n                \"model\": \"claude-sonnet-5-5\",\n                \"max_tokens\": 1024,\n                \"messages\": [{\"role\": \"user\", \"content\": doc.text}],\n            },\n        }\n        for doc in documents\n    ]\n)\n\n# Later, once the batch has ended (order is not guaranteed):\nfor item in client.messages.batches.results(batch.id):\n    if item.result.type == \"succeeded\":\n        save(item.custom_id, item.result.message)\n    else:  # errored, canceled or expired: resubmit only these\n        retry.append(item.custom_id)" }], title: "Creating a batch (Java and Python)" },
      { versus: { bad: ['A check that blocks the merge', 'A customer waiting on screen'], good: ['Overnight report', 'Weekly audit', 'Nightly test generation'] } },
      { layers: [['Wait before submission', 'at most 6 h (use 4 h for margin)'], ['Processing', 'up to 24 h'], ['Promised deadline', '30 h']], title: 'SLA math: wait + 24 h ≤ deadline' },
      { tip: 'Test the prompt on a sample before the full volume and resubmit **only** the failures.' },
    ] },
    { id: '4.6', title: 'Multi-instance and multi-pass review', priority: 'medium', summary: 'Fresh eyes and focus on one part at a time.', blocks: [
      { hub: { center: 'PR with 14 files', spokes: [['Pass A', 'file 1'], ['Pass B', 'file 2'], ['Pass …', 'other files'], ['Integration', 'cross-file flow']] }, title: 'Multi-pass review' },
      { list: ['A larger window does **not** fix attention dilution.', 'Self-review is weak: the model carries the reasoning it used to generate.', 'An independent instance without that reasoning finds more issues.', 'Per-finding confidence can route review, **if calibrated**.'] },
      { trap: 'Running three reviews and reporting only what appears in two **hides** real bugs caught intermittently.' },
    ] },
  ],
};
export default content;
