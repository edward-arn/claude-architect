import { readFileSync, readdirSync } from 'node:fs';
import { TOPICS, ASSOCIATE } from './topics.mjs';
import { report } from './quality.mjs';

const root = new URL('../data/', import.meta.url);
const read = file => JSON.parse(readFileSync(new URL(file, root), 'utf8'));
const { certifications } = read('meta.json');
const questions = readdirSync(new URL('bank/', root)).filter(f => f.endsWith('.json')).sort().flatMap(f => read('bank/' + f));
const errors = [];
const fail = (id, message) => errors.push(`${id}: ${message}`);
const text = value => typeof value === 'string' && value.trim().length > 0;
const keys = value => Object.keys(value || {}).sort().join('');
const OFFICIAL = /^https:\/\/((platform|code|docs|support|privacy|academy)\.claude\.com|claude\.com|modelcontextprotocol\.io|www\.anthropic\.com|cc\.sj-cdn\.net|everpath-course-content\.s3-accelerate\.amazonaws\.com)\//;

// Questions without "cert" belong to the Architect, the first certification of the app.
const ARCHITECT = 'ccar-f';
const CERTS = { [ARCHITECT]: { topics: TOPICS, study: 'study/' }, 'ccao-f': { topics: ASSOCIATE, study: 'study/ccao-f/' } };

const ids = new Set();
for (const q of questions) {
  if (ids.has(q.id)) fail(q.id, 'duplicate id');
  ids.add(q.id);
  if (!CERTS[q.cert ?? ARCHITECT]) fail(q.id || '(no id)', `unknown certification ${q.cert}`);
}

function checkQuestion(q, meta, topics) {
  const id = q.id || '(no id)';
  for (const field of ['id', 'topic', 'question', 'explanation_correct', 'key_concept', 'memory_tip', 'common_trap']) if (!text(q[field])) fail(id, `missing ${field}`);
  const topic = topics.find(t => t.id === q.topic);
  if (!topic) fail(id, 'unknown topic');
  else {
    if (topic.domain !== q.domain) fail(id, 'topic does not belong to domain');
    if (q.priority !== topic.priority) fail(id, `priority should be ${topic.priority}`);
    if (q.high_yield !== (topic.priority === 'high')) fail(id, 'high_yield must match high priority');
  }
  if (!meta.domains.some(d => d.id === q.domain)) fail(id, 'invalid domain');
  // An exam without official scenarios uses an empty string.
  if (meta.scenarios.length ? !meta.scenarios.some(s => s.id === q.scenario) : q.scenario !== '') fail(id, 'invalid scenario');
  if (!['easy', 'medium', 'hard'].includes(q.difficulty)) fail(id, 'invalid difficulty');
  if (!['ok', 'needs_review'].includes(q.status)) fail(id, 'invalid status');
  const letters = keys(q.options);
  const correct = Array.isArray(q.correct) ? q.correct : [];
  // Single answer: A-D with one key. Multiple response: A-E with two keys.
  if (!((letters === 'ABCD' && correct.length === 1) || (letters === 'ABCDE' && correct.length === 2))) fail(id, 'needs A-D with 1 correct, or A-E with 2 correct');
  if (new Set(correct).size !== correct.length || correct.some(l => !letters.includes(l))) fail(id, 'invalid correct letters');
  if (Object.values(q.options || {}).some(v => !text(v))) fail(id, 'empty option');
  if (correct.length > 1 && !/\b(two|which 2)\b/i.test(q.question)) fail(id, 'multiple-response question must say how many to pick');
  const expected = [...letters].filter(l => !correct.includes(l)).join('');
  if (keys(q.explanation_wrong) !== expected) fail(id, 'explanation_wrong must cover exactly the wrong options');
  if (Object.values(q.explanation_wrong || {}).some(v => !text(v))) fail(id, 'empty explanation_wrong');
  // Portuguese version: same options and wrong-answer letters as the English one.
  for (const field of ['question', 'explanation_correct', 'key_concept', 'memory_tip', 'common_trap']) if (!text(q.pt?.[field])) fail(id, `missing pt.${field}`);
  for (const field of ['options', 'explanation_wrong']) {
    if (keys(q.pt?.[field]) !== keys(q[field])) fail(id, `pt.${field} letters differ`);
    if (Object.values(q.pt?.[field] || {}).some(v => !text(v))) fail(id, `empty pt.${field}`);
  }
  if (!q.references?.length) fail(id, 'empty references');
  else for (const url of q.references) if (!OFFICIAL.test(url)) fail(id, 'non-official reference ' + url);
}

function checkCertification(meta, { topics, study: folder }) {
  const bank = questions.filter(q => (q.cert ?? ARCHITECT) === meta.id);
  const where = name => `${meta.code} ${name}`;
  const count = key => bank.reduce((acc, q) => (acc[q[key]] = (acc[q[key]] || 0) + 1, acc), {});
  const share = n => n / bank.length * 100;
  for (const q of bank) checkQuestion(q, meta, topics);

  if (meta.domains.reduce((n, d) => n + d.weight, 0) !== 100) fail(where('meta'), 'domain weights must add up to 100');
  if (meta.domains.reduce((n, d) => n + d.examQuestions, 0) !== meta.exam.questions) fail(where('meta'), 'domain quotas must add up to the exam size');
  const domains = count('domain');
  for (const d of meta.domains) if (Math.abs(share(domains[d.id] || 0) - d.weight) > 2) fail(where('distribution'), `domain ${d.id} is ${share(domains[d.id] || 0).toFixed(1)}%, expected ${d.weight}% ±2`);
  const scenarios = count('scenario');
  for (const s of meta.scenarios) if (Math.abs(share(scenarios[s.id] || 0) - 100 / meta.scenarios.length) > 3) fail(where('distribution'), `scenario ${s.id} has ${scenarios[s.id] || 0} questions`);
  const difficulty = count('difficulty');
  for (const [level, target] of Object.entries({ easy: 20, medium: 50, hard: 30 })) if (Math.abs(share(difficulty[level] || 0) - target) > 6) fail(where('distribution'), `${level} is ${share(difficulty[level] || 0).toFixed(1)}%, expected ${target}% ±6`);
  const highYield = bank.filter(q => q.high_yield).length;
  if (share(highYield) < 40) fail(where('distribution'), 'less than 40% high_yield');
  if (meta.scenarios.length) {
    // Every possible draw of scenarios must be able to fill the domain quotas of an exam.
    const names = meta.scenarios.map(s => s.id);
    for (let a = 0; a < names.length; a++) for (let b = a + 1; b < names.length; b++) {
      const draw = names.filter((_, i) => i !== a && i !== b);
      for (const d of meta.domains) if (bank.filter(q => q.domain === d.id && draw.includes(q.scenario)).length < d.examQuestions) fail(where('exam'), `draw ${draw.join(',')} cannot fill domain ${d.id}`);
    }
  } else for (const d of meta.domains) if ((domains[d.id] || 0) < d.examQuestions) fail(where('exam'), `cannot fill domain ${d.id}`);
  for (const topic of topics) if (!bank.some(q => q.topic === topic.id)) fail(where('coverage'), `no question for ${topic.id}`);

  for (const kind of ['flashcards', 'cheatsheets']) {
    const en = read(`${folder}${kind}.json`), pt = read(`${folder}${kind}.pt.json`);
    for (const d of meta.domains) if (!en.some(c => c.domain === d.id)) fail(where('study'), `no ${kind} for domain ${d.id}`);
    if (en.map(c => c.domain).join() !== pt.map(c => c.domain).join()) fail(where('study'), `${kind} differ between languages`);
  }

  console.log(`\n${meta.code} · questions: ${bank.length}`);
  console.log('By domain:', domains);
  if (meta.scenarios.length) console.log('By scenario:', scenarios);
  console.log('By difficulty:', difficulty);
  console.log('By priority:', count('priority'));
  console.log(`High-yield: ${highYield} (${share(highYield).toFixed(1)}%)`);
  console.log('Multiple response:', bank.filter(q => q.correct.length > 1).length);
  console.log('Correct letters:', bank.flatMap(q => q.correct).reduce((acc, l) => (acc[l] = (acc[l] || 0) + 1, acc), {}));
  // Tells that let someone answer by the form of the options instead of the content.
  const quality = report(bank);
  console.log('Tells:', Object.fromEntries(Object.entries(quality.rates).map(([k, v]) => [k, (v * 100).toFixed(0) + '%'])));
  if (process.argv.includes('--tells')) for (const [id, list] of Object.entries(quality.flagged)) console.log(`  ${id}: ${list.join(', ')}`);
  for (const failure of quality.failures) fail(where('quality'), failure + ' (run with --tells for the list)');
  const review = bank.filter(q => q.status === 'needs_review');
  console.log(`needs_review (${review.length}): ${review.map(q => q.id).join(', ') || 'none'}`);
}

for (const [id, settings] of Object.entries(CERTS)) {
  const meta = certifications.find(c => c.id === id);
  if (meta) checkCertification(meta, settings); else fail('meta', `missing certification ${id}`);
}
if (errors.length) { console.error(`\nFAILED with ${errors.length} error(s):\n` + errors.join('\n')); process.exit(1); }
console.log('\nOK');
