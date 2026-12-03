import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOPICS } from '../scripts/topics.mjs';

// The study guide must cover every task statement with the same priority used by the bank.
test('study guide covers all task statements', () => {
  for (const folder of ['', 'en/']) {
  const found = [1, 2, 3, 4, 5].flatMap(n => [...readFileSync(new URL(`../frontend/src/content/${folder}d${n}.ts`, import.meta.url), 'utf8')
    .matchAll(/id: '(\d\.\d)', title: '.*?', priority: '(\w+)'/g)].map(m => `${m[1]} ${m[2]}`));
  assert.deepEqual(found, TOPICS.map(t => `${t.id} ${t.priority}`));
  }
});
