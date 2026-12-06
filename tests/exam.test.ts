import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { buildExam, buildPractice, grade, groupCases, isCorrect, scaledScore, usable } from '../backend/src/exam.ts';
import { report } from '../scripts/quality.mjs';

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

test('exams and practice tests use only reviewed questions', () => {
  const ready = usable(bank);
  assert.ok(ready.length < bank.length || bank.every(q => q.status === 'ok'));
  assert.ok(ready.every(q => q.status === 'ok'));
});

test('questions not answered yet come first, in exams and practice tests', () => {
  const ready = usable(bank);
  for (let run = 0; run < 50; run++) {
    // Mark everything as seen except a handful per domain and scenario.
    const fresh = new Set(meta.domains.flatMap((d: any) => ids.flatMap((s: string) => ready.filter(q => q.domain === d.id && q.scenario === s).slice(0, 2).map(q => q.id))));
    const seen = new Set(ready.map(q => q.id).filter(id => !fresh.has(id)));
    const { scenarios, questions } = buildExam(ready, meta.domains, ids, 4, Math.random, seen);
    const available = ready.filter(q => fresh.has(q.id) && scenarios.includes(q.scenario));
    for (const d of meta.domains) {
      const inExam = questions.filter(q => q.domain === d.id);
      const freshAvailable = available.filter(q => q.domain === d.id).length;
      assert.ok(inExam.filter(q => fresh.has(q.id)).length >= Math.min(freshAvailable, d.examQuestions) - 1, `domain ${d.id}`);
    }
    const practice = buildPractice(ready, meta.domains, 10, undefined, Math.random, new Set(ready.slice(10).map(q => q.id)));
    assert.equal(practice.length, 10);
  }
});

test('practice by scenario keeps to that scenario and fills the requested size', () => {
  const ready = usable(bank);
  for (const s of ids) {
    const list = buildPractice(ready, meta.domains, 15, s);
    assert.equal(list.length, Math.min(15, ready.filter(q => q.scenario === s).length));
    assert.ok(list.every(q => q.scenario === s));
    assert.equal(new Set(list.map(q => q.id)).size, list.length);
  }
});

test('questions of the same case stay together', () => {
  const sample = usable(bank).slice(0, 6).map((q, i) => ({ ...q, case: i % 2 ? 'k' : undefined }));
  const grouped = groupCases([sample[1], sample[0], sample[4], sample[3], sample[5], sample[2]]);
  const positions = grouped.map((q, i) => q.case ? i : -1).filter(i => i >= 0);
  assert.equal(grouped.length, 6);
  assert.deepEqual(positions, [0, 1, 2]);
});

test('grade groups by topic', () => {
  const { questions } = buildExam(usable(bank), meta.domains, ids);
  const result = grade(questions, {});
  assert.equal(Object.values(result.byTopic).reduce((n, g) => n + g.total, 0), 60);
});

test('options do not give the answer away by their form', () => {
  assert.deepEqual(report(bank).failures, []);
});

test('questions of a case share a scenario', () => {
  const cases = new Map<string, Set<string>>();
  for (const q of bank.filter((q: any) => q.case)) cases.set(q.case, (cases.get(q.case) ?? new Set()).add(q.scenario));
  assert.ok(cases.size > 0);
  for (const [id, scenarios] of cases) assert.equal(scenarios.size, 1, id);
});
