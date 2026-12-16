import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { buildFeedback } from '../backend/src/feedback.ts';
import { PASS_RATE } from '../backend/src/exam.ts';
import { fromRow, toRow } from '../backend/src/bank.ts';

const data = new URL('../data/', import.meta.url);
const read = (f: string) => JSON.parse(readFileSync(new URL(f, data), 'utf8'));
const meta = read('meta.json').certifications.find((c: any) => c.id === 'ccar-f');
const everything = readdirSync(new URL('bank/', data)).flatMap(f => read('bank/' + f));
const bank = everything.filter((q: any) => !q.cert);
const of = (domain: number, n: number, correct: boolean) => bank.filter(q => q.domain === domain).slice(0, n).map(q => ({ questionId: q.id, correct }));

test('every question survives the round trip through the database row', () => {
  for (const q of everything) assert.deepEqual(fromRow(toRow(q)), q);
});

test('without answers nothing is recommended', () => {
  const f = buildFeedback(bank, meta.domains, [], PASS_RATE);
  assert.deepEqual([f.total, f.priorities, f.topics], [0, [], []]);
  assert.ok(f.domains.every(d => d.status === 'none'));
});

test('weak domains are ranked, strong and barely tested ones are not', () => {
  const f = buildFeedback(bank, meta.domains, [...of(1, 10, false), ...of(2, 10, true), ...of(5, 10, false), ...of(3, 2, false)], PASS_RATE);
  assert.deepEqual(f.priorities, [1, 5]); // same error rate: the heavier domain comes first
  assert.deepEqual(f.domains.map(d => d.status), ['study', 'good', 'few', 'none', 'study']);
  assert.ok(f.topics.every(x => x.domain !== 2));
  assert.ok(f.topics.every(x => x.wrong.every(w => w.key_concept && w.pt.common_trap)));
});

test('a question answered right later is no longer pending but its miss is kept', () => {
  const [q] = bank;
  const f = buildFeedback(bank, meta.domains, [{ questionId: q.id, correct: false }, { questionId: q.id, correct: true }, { questionId: 'gone', correct: false }], PASS_RATE);
  assert.deepEqual([f.total, f.correct, f.pending], [2, 1, 0]);
  assert.deepEqual(f.topics[0].wrong.map(w => [w.id, w.times, w.pending]), [[q.id, 1, false]]);
});

test('target matches the passing score', () => assert.equal(Math.ceil(PASS_RATE * 60), 44));

const official = { domains: { 1: 90, 2: 40, 3: 80, 4: 75, 5: 30 }, topics: { '2.4': 20, '5.1': 0, '1.1': 100 } };

test('a real score report guides the feedback before there is practice', () => {
  const f = buildFeedback(bank, meta.domains, [], PASS_RATE, official);
  assert.deepEqual(f.domains.map(d => d.status), ['good', 'study', 'reinforce', 'reinforce', 'study']);
  assert.deepEqual(new Set(f.priorities.slice(0, 2)), new Set([2, 5]));
  // Weak topics of the report are listed, even with no answers; a perfect one is not.
  assert.deepEqual(new Set(f.topics.map(x => x.topic)), new Set(['2.4', '5.1']));
  assert.equal(f.total, 0);
});

test('a few practice answers do not override the score report', () => {
  const f = buildFeedback(bank, meta.domains, [...of(1, 4, true), ...of(1, 6, false).slice(4), ...of(5, 5, true)], PASS_RATE, official);
  assert.equal(f.domains[0].status, 'reinforce');
  assert.equal(f.domains[4].status, 'study');
});

test('practice gradually outweighs the score report', () => {
  const before = buildFeedback(bank, meta.domains, [], PASS_RATE, official).domains[4];
  const after = buildFeedback(bank, meta.domains, of(5, 45, true), PASS_RATE, official).domains[4];
  assert.equal(before.status, 'study');
  assert.equal(after.status, 'good');
  assert.ok(after.score < before.score);
});
