import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { buildExam, grade, isCorrect, scaledScore } from '../backend/src/exam.ts';

const data = new URL('../data/', import.meta.url);
const read = (f: string) => JSON.parse(readFileSync(new URL(f, data), 'utf8'));
const meta = read('meta.json');
const bank = readdirSync(new URL('bank/', data)).flatMap(f => read('bank/' + f));
const ids = meta.scenarios.map((s: any) => s.id);

test('exam has 60 unique questions from 4 scenarios following domain weights', () => {
  for (let run = 0; run < 300; run++) {
    const { scenarios, questions } = buildExam(bank, meta.domains, ids);
    assert.equal(scenarios.length, 4);
    assert.equal(questions.length, 60);
    assert.equal(new Set(questions.map(q => q.id)).size, 60);
    assert.ok(questions.every(q => scenarios.includes(q.scenario)));
    for (const d of meta.domains) assert.equal(questions.filter(q => q.domain === d.id).length, d.examQuestions);
    for (const s of scenarios) assert.ok(questions.filter(q => q.scenario === s).length >= 10, 'scenarios are balanced');
  }
});

test('scaled score goes from 100 to 1000 with a 720 cut', () => {
  assert.equal(scaledScore(0, 60), 100);
  assert.equal(scaledScore(60, 60), 1000);
  assert.equal(scaledScore(41, 60), 715);
  assert.equal(scaledScore(42, 60), 730);
});

test('multiple response is all or nothing', () => {
  const q = bank.find(q => q.correct.length === 2);
  assert.ok(isCorrect(q, [...q.correct].reverse()));
  assert.ok(!isCorrect(q, [q.correct[0]]));
  assert.ok(!isCorrect(q, []));
});

test('grade counts unanswered as wrong and groups by domain and scenario', () => {
  const { questions } = buildExam(bank, meta.domains, ids);
  const answers = Object.fromEntries(questions.slice(0, 42).map(q => [q.id, q.correct]));
  const result = grade(questions, answers);
  assert.deepEqual([result.correct, result.total, result.score, result.passed], [42, 60, 730, true]);
  assert.equal(Object.values(result.byDomain).reduce((n, g) => n + g.total, 0), 60);
  assert.equal(Object.values(result.byScenario).reduce((n, g) => n + g.correct, 0), 42);
  assert.equal(grade(questions, {}).passed, false);
});
