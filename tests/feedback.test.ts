import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { buildFeedback, targetRate } from '../backend/src/feedback.ts';
import { fromRow, toRow } from '../backend/src/bank.ts';

const data = new URL('../data/', import.meta.url);
const read = (f: string) => JSON.parse(readFileSync(new URL(f, data), 'utf8'));
const meta = read('meta.json');
const bank = readdirSync(new URL('bank/', data)).flatMap(f => read('bank/' + f));
const of = (domain: number, n: number, correct: boolean) => bank.filter(q => q.domain === domain).slice(0, n).map(q => ({ questionId: q.id, correct }));

test('every question survives the round trip through the database row', () => {
  for (const q of bank) assert.deepEqual(fromRow(toRow(q)), q);
});

test('without answers nothing is recommended', () => {
  const f = buildFeedback(bank, meta.domains, []);
  assert.deepEqual([f.total, f.priorities, f.topics], [0, [], []]);
  assert.ok(f.domains.every(d => d.status === 'none'));
});

test('weak domains are ranked, strong and barely tested ones are not', () => {
  const f = buildFeedback(bank, meta.domains, [...of(1, 10, false), ...of(2, 10, true), ...of(5, 10, false), ...of(3, 2, false)]);
  assert.deepEqual(f.priorities, [1, 5]); // same error rate: the heavier domain comes first
  assert.deepEqual(f.domains.map(d => d.status), ['study', 'good', 'few', 'none', 'study']);
  assert.ok(f.topics.every(x => x.domain !== 2));
  assert.ok(f.topics.every(x => x.wrong.every(w => w.key_concept && w.pt.common_trap)));
});

test('a question answered right later is no longer pending but its miss is kept', () => {
  const [q] = bank;
  const f = buildFeedback(bank, meta.domains, [{ questionId: q.id, correct: false }, { questionId: q.id, correct: true }, { questionId: 'gone', correct: false }]);
  assert.deepEqual([f.total, f.correct, f.pending], [2, 1, 0]);
  assert.deepEqual(f.topics[0].wrong.map(w => [w.id, w.times, w.pending]), [[q.id, 1, false]]);
});

test('target matches the passing score', () => assert.equal(Math.ceil(targetRate(720) * 60), 42));
