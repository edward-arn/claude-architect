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

test('every topic has a concept text in both languages', async () => {
  for (const lang of ['', 'en/']) {
    const { default: concepts } = await import(`../frontend/src/content/${lang}concepts.ts`);
    assert.equal(Object.keys(concepts).length, 30);
    for (let d = 1; d <= 5; d++) {
      const { default: domain } = await import(`../frontend/src/content/${lang}d${d}.ts`);
      for (const topic of domain.topics) assert.equal(concepts[topic.id]?.filter(Boolean).length, 3, `${lang}${topic.id}`);
    }
  }
});

test('videos point to existing topics', async () => {
  const { videos } = await import('../frontend/src/content/videos.ts');
  for (const [topic, list] of Object.entries(videos)) {
    assert.ok(TOPICS.some(t => t.id === topic), topic);
    for (const video of list) assert.match(video.id, /^[\w-]{11}$/);
  }
});

test('lab page shows the same code as labs/', async () => {
  const { labCode } = await import('../frontend/src/content/labCode.ts');
  for (const { file, parts } of Object.values(labCode)) {
    assert.equal(parts.join(''), readFileSync(new URL(`../labs/${file}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n'), file);
  }
});
