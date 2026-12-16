// Prints SQL that copies the questions of data/bank onto the rows that already exist in the Question table.
// New ids are inserted by the backend at startup; this script only updates existing ones.
// Usage: node scripts/sync-questions.mjs | docker compose exec -T postgres psql -U ccarf -d ccarf -v ON_ERROR_STOP=1
import { readFileSync, readdirSync } from 'node:fs';

const bank = new URL('../data/bank/', import.meta.url);
const questions = readdirSync(bank).filter(f => f.endsWith('.json')).sort().flatMap(f => JSON.parse(readFileSync(new URL(f, bank), 'utf8')));

const TAG = '$q$';
const quote = value => {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  if (text.includes(TAG)) throw new Error(`text contains the quote tag ${TAG}`);
  return TAG + text + TAG;
};
const json = value => `${quote(value)}::jsonb`;

console.log('BEGIN;');
for (const q of questions) {
  const set = {
    certification: quote(q.cert ?? 'ccar-f'), domain: q.domain, topic: quote(q.topic), scenario: quote(q.scenario), difficulty: quote(q.difficulty), priority: quote(q.priority),
    highYield: q.high_yield, status: quote(q.status), question: quote(q.question), options: json(q.options), correct: json(q.correct),
    explanationCorrect: quote(q.explanation_correct), explanationWrong: json(q.explanation_wrong), keyConcept: quote(q.key_concept),
    memoryTip: quote(q.memory_tip), commonTrap: quote(q.common_trap), references: json(q.references), pt: json(q.pt),
    caseId: q.case ? quote(q.case) : 'NULL', updatedAt: 'now()',
  };
  console.log(`UPDATE "Question" SET ${Object.entries(set).map(([k, v]) => `"${k}" = ${v}`).join(', ')} WHERE id = ${quote(q.id)};`);
}
console.log('COMMIT;');
