// Pure exam rules (no framework imports) so they can be unit tested with `node --test`.
export type Question = {
  pt: { question: string; options: Record<string, string>; explanation_correct: string; explanation_wrong: Record<string, string>; key_concept: string; memory_tip: string; common_trap: string };
  id: string; domain: number; topic: string; scenario: string; difficulty: string; priority: string; high_yield: boolean;
  status: string; question: string; options: Record<string, string>; correct: string[]; explanation_correct: string;
  explanation_wrong: Record<string, string>; key_concept: string; memory_tip: string; common_trap: string; references: string[];
  /** Questions about the same case share this id and are shown one after the other. */
  case?: string;
  /** Certification id. Absent means 'ccar-f'. */
  cert?: string;
};
export type Domain = { id: number; name: string; weight: number; examQuestions: number };

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/** Only reviewed questions go into exams and practice tests. */
export const usable = (bank: Question[]) => bank.filter(q => q.status === 'ok');

/** Shuffled, with the questions the person has not answered yet first. */
export function unseenFirst(items: Question[], seen: Set<string>, random: () => number = Math.random) {
  return [...shuffle(items.filter(q => !seen.has(q.id)), random), ...shuffle(items.filter(q => seen.has(q.id)), random)];
}

/** Keeps the order, but pulls the other questions of the same case right after the first one. */
export function groupCases(items: Question[]) {
  const out: Question[] = [];
  for (const q of items) {
    if (out.includes(q)) continue;
    out.push(...(q.case ? items.filter(x => x.case === q.case).sort((a, b) => a.id.localeCompare(b.id)) : [q]));
  }
  return out;
}

/** Exam without scenarios: each domain quota, unseen questions first, in random order. */
export function buildPlainExam(bank: Question[], domains: Domain[], random: () => number = Math.random, seen = new Set<string>()) {
  const picked = domains.flatMap(d => unseenFirst(bank.filter(q => q.domain === d.id), seen, random).slice(0, d.examQuestions));
  return { scenarios: [] as string[], questions: groupCases(shuffle(picked, random)) };
}

/** Draws `scenarioCount` scenarios, then fills each domain quota spreading the picks evenly across them, unseen questions first. */
export function buildExam(bank: Question[], domains: Domain[], scenarioIds: string[], scenarioCount = 4, random: () => number = Math.random, seen = new Set<string>()) {
  const scenarios = shuffle(scenarioIds, random).slice(0, scenarioCount);
  const used: Record<string, number> = Object.fromEntries(scenarios.map(s => [s, 0]));
  const picked: Question[] = [];
  for (const domain of domains) {
    const pool = unseenFirst(bank.filter(q => q.domain === domain.id && scenarios.includes(q.scenario)), seen, random);
    for (let n = 0; n < domain.examQuestions && pool.length; n++) {
      // Least used scenario; among those, the earliest in the pool (unseen first).
      let best = 0;
      pool.forEach((q, i) => { if (used[q.scenario] < used[pool[best].scenario]) best = i; });
      const [q] = pool.splice(best, 1);
      used[q.scenario]++;
      picked.push(q);
    }
  }
  // As in the real exam, questions are grouped by scenario.
  const questions = scenarios.flatMap(s => groupCases(shuffle(picked.filter(q => q.scenario === s), random)));
  return { scenarios, questions };
}

/** Practice test: proportional to domain weights, or a single scenario in exam order. Unseen questions first. */
export function buildPractice(bank: Question[], domains: Domain[], size: number, scenario?: string, random: () => number = Math.random, seen = new Set<string>()) {
  if (scenario) return groupCases(unseenFirst(bank.filter(q => q.scenario === scenario), seen, random).slice(0, size));
  const picked = domains.flatMap(d => unseenFirst(bank.filter(q => q.domain === d.id), seen, random).slice(0, Math.round(size * d.weight / 100)));
  const rest = unseenFirst(bank.filter(q => !picked.includes(q)), seen, random);
  return shuffle([...picked, ...rest].slice(0, size), random);
}

/** Questions of the given topics, most urgent topic first: picks go round-robin across the topics, unseen questions first. */
export function buildFocused(bank: Question[], topics: string[], size: number, random: () => number = Math.random, seen = new Set<string>()) {
  const pools = topics.map(topic => unseenFirst(bank.filter(q => q.topic === topic), seen, random));
  const picked: Question[] = [];
  while (picked.length < size && pools.some(p => p.length)) for (const pool of pools) if (pool.length && picked.length < size) picked.push(pool.shift()!);
  return groupCases(shuffle(picked, random));
}

/** All-or-nothing: multiple-response items need exactly the right set. */
export function isCorrect(question: Question, selected: string[]) {
  return selected.length === question.correct.length && question.correct.every(letter => selected.includes(letter));
}

/**
 * Share of right answers assumed to match the passing score. Anthropic does not publish its scaling.
 * A straight 100-1000 line would put it at 68.9%; the app stays a little stricter on purpose.
 */
export const PASS_RATE = 0.725;

/** Estimated score on the 100-1000 scale: two straight lines that meet at the passing score. */
export function scaledScore(correct: number, total: number, passingScore = 720) {
  if (!total) return 100;
  const rate = correct / total;
  return Math.round(rate < PASS_RATE ? 100 + (passingScore - 100) * rate / PASS_RATE : passingScore + (1000 - passingScore) * (rate - PASS_RATE) / (1 - PASS_RATE));
}

export function grade(questions: Question[], answers: Record<string, string[]>, passingScore = 720) {
  const group = (key: (q: Question) => string) => {
    const out: Record<string, { correct: number; total: number }> = {};
    for (const q of questions) {
      const g = out[key(q)] ??= { correct: 0, total: 0 };
      g.total++;
      if (isCorrect(q, answers[q.id] || [])) g.correct++;
    }
    return out;
  };
  const correct = questions.filter(q => isCorrect(q, answers[q.id] || [])).length;
  const score = scaledScore(correct, questions.length, passingScore);
  return { correct, total: questions.length, score, passed: score >= passingScore, byDomain: group(q => String(q.domain)), byScenario: questions.some(q => q.scenario) ? group(q => q.scenario) : {}, byTopic: group(q => q.topic) };
}
