import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ASSOCIATE, TOPICS } from '../scripts/topics.mjs';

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

const kinds = (blocks: object[]) => blocks.map(b => Object.keys(b).find(k => k !== 'title'));

test('worked questions: every topic has at least two, well formed, in both languages', async () => {
  const { default: pt } = await import('../frontend/src/content/practice/index.ts');
  const { default: en } = await import('../frontend/src/content/en/practice/index.ts');
  const ids = TOPICS.map(t => t.id);
  for (const practice of [pt, en]) {
    assert.deepEqual(Object.keys(practice).sort(), [...ids].sort());
    for (const [id, blocks] of Object.entries(practice) as [string, any[]][]) {
      const questions = blocks.filter(b => 'scenario' in b).map(b => b.scenario);
      assert.ok(questions.length >= 2, `${id}: at least two worked questions`);
      for (const s of questions) {
        assert.equal(s.options.length, 4, id);
        assert.ok(s.answer >= 0 && s.answer < 4, id);
        for (const o of s.options) assert.ok(o.text.trim() && o.why.trim(), `${id}: option text and why`);
      }
      assert.ok(blocks.some(b => 'check' in b), `${id}: reflection check`);
      for (const b of blocks.filter(b => 'see' in b)) for (const ref of b.see) assert.ok(ids.includes(ref) && ref !== id, `${id} → ${ref}`);
    }
  }
  // Same structure and same answers in both languages.
  for (const id of ids) {
    assert.deepEqual(kinds(pt[id]), kinds(en[id]), id);
    assert.deepEqual(pt[id].map((b: any) => b.scenario?.answer ?? b.see), en[id].map((b: any) => b.scenario?.answer ?? b.see), id);
  }
});

test('guide topics have the same blocks in both languages, and code tabs match', async () => {
  for (let d = 1; d <= 5; d++) {
    const { default: pt } = await import(`../frontend/src/content/d${d}.ts`);
    const { default: en } = await import(`../frontend/src/content/en/d${d}.ts`);
    pt.topics.forEach((topic: any, i: number) => {
      const other = en.topics[i].blocks;
      assert.deepEqual(kinds(topic.blocks), kinds(other), topic.id);
      topic.blocks.forEach((b: any, j: number) => {
        if ('tabs' in b) assert.deepEqual(b.tabs.map((x: any) => x.label), other[j].tabs.map((x: any) => x.label), topic.id);
        if ('diff' in b) assert.deepEqual(b.diff.variants.map((x: any) => x.label), other[j].diff.variants.map((x: any) => x.label), topic.id);
      });
    });
  }
});

test('associate guide covers the 21 skills in both languages', async () => {
  const { default: associate } = await import('../frontend/src/content/associate/index.ts');
  const meta = JSON.parse(readFileSync(new URL('../data/meta.json', import.meta.url), 'utf8')).certifications.find((c: any) => c.id === 'ccao-f');
  const ids = ASSOCIATE.map(t => t.id);
  for (const lang of ['pt', 'en'] as const) {
    const guide = associate[lang];
    const topics = guide.domains.flatMap(d => d.topics);
    assert.deepEqual(topics.map(x => `${x.id} ${x.priority}`), ASSOCIATE.map(t => `${t.id} ${t.priority}`));
    assert.deepEqual(guide.weights, meta.domains.map((d: any) => d.weight));
    assert.equal(guide.names.length, guide.domains.length);
    // No pair of languages may be left unresolved.
    assert.ok(!/"pt":"|"en":"/.test(JSON.stringify({ ...guide, videos: {} })), lang);
    for (const id of ids) {
      assert.equal(guide.concepts[id].filter(Boolean).length, 3, id);
      const questions = guide.practice[id].flatMap(b => 'scenario' in b ? [b.scenario] : []);
      assert.ok(questions.length >= 2, `${id}: at least two worked questions`);
      for (const s of questions) { assert.equal(s.options.length, 4, id); assert.ok(s.answer >= 0 && s.answer < 4, id); }
      assert.ok(guide.practice[id].some(b => 'check' in b), `${id}: reflection check`);
      for (const b of guide.practice[id]) if ('see' in b) for (const ref of b.see) assert.ok(ids.includes(ref) && ref !== id, `${id} → ${ref}`);
      for (const video of guide.videos[id]) assert.match(video.id, /^[\w-]{11}$/);
    }
    // The lab needs an introduction, one tab per name and a troubleshooting section.
    assert.equal(guide.lab.sections.length, guide.lab.names.length + 2);
  }
});
