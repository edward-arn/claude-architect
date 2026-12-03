// Pure exam rules (no framework imports) so they can be unit tested with `node --test`.
export type Question = {
  pt: { question: string; options: Record<string, string>; explanation_correct: string; explanation_wrong: Record<string, string>; key_concept: string; memory_tip: string; common_trap: string };
  id: string; domain: number; topic: string; scenario: string; difficulty: string; priority: string; high_yield: boolean;
  status: string; question: string; options: Record<string, string>; correct: string[]; explanation_correct: string;
  explanation_wrong: Record<string, string>; key_concept: string; memory_tip: string; common_trap: string; references: string[];
};
export type Domain = { id: number; name: string; weight: number; examQuestions: number };

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/** Draws `scenarioCount` scenarios, then fills each domain quota spreading the picks evenly across them. */
export function buildExam(bank: Question[], domains: Domain[], scenarioIds: string[], scenarioCount = 4, random: () => number = Math.random) {
  const scenarios = shuffle(scenarioIds, random).slice(0, scenarioCount);
  const used: Record<string, number> = Object.fromEntries(scenarios.map(s => [s, 0]));
  const picked: Question[] = [];
  for (const domain of domains) {
    const pool = shuffle(bank.filter(q => q.domain === domain.id && scenarios.includes(q.scenario)), random);
    for (let n = 0; n < domain.examQuestions && pool.length; n++) {
      let best = 0;
      pool.forEach((q, i) => { if (used[q.scenario] < used[pool[best].scenario]) best = i; });
      const [q] = pool.splice(best, 1);
      used[q.scenario]++;
      picked.push(q);
    }
  }
  // As in the real exam, questions are grouped by scenario.
  const questions = scenarios.flatMap(s => shuffle(picked.filter(q => q.scenario === s), random));
  return { scenarios, questions };
}

/** All-or-nothing: multiple-response items need exactly the right set. */
export function isCorrect(question: Question, selected: string[]) {
  return selected.length === question.correct.length && question.correct.every(letter => selected.includes(letter));
}

/** Linear approximation of the 100-1000 scale. Anthropic does not publish its real scaling. */
export function scaledScore(correct: number, total: number) {
  return total ? Math.round(100 + 900 * correct / total) : 100;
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
  const score = scaledScore(correct, questions.length);
  return { correct, total: questions.length, score, passed: score >= passingScore, byDomain: group(q => String(q.domain)), byScenario: group(q => q.scenario) };
}
