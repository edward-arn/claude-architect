// Conversion between the JSON files of data/bank and the Question table.
import type { Question } from './exam';

/** Questions without `cert` belong to the first certification the app had. */
export const ARCHITECT = 'ccar-f';

export const toRow = (q: Question) => ({
  id: q.id, certification: q.cert ?? ARCHITECT, domain: q.domain, topic: q.topic, scenario: q.scenario, difficulty: q.difficulty, priority: q.priority, highYield: q.high_yield, status: q.status,
  question: q.question, options: q.options, correct: q.correct, explanationCorrect: q.explanation_correct, explanationWrong: q.explanation_wrong,
  keyConcept: q.key_concept, memoryTip: q.memory_tip, commonTrap: q.common_trap, references: q.references, pt: q.pt, caseId: q.case ?? null,
});

export const fromRow = (r: any): Question => ({
  id: r.id, domain: r.domain, topic: r.topic, scenario: r.scenario, difficulty: r.difficulty, priority: r.priority, high_yield: r.highYield, status: r.status,
  question: r.question, options: r.options, correct: r.correct, explanation_correct: r.explanationCorrect, explanation_wrong: r.explanationWrong,
  key_concept: r.keyConcept, memory_tip: r.memoryTip, common_trap: r.commonTrap, references: r.references, pt: r.pt,
  ...(r.caseId ? { case: r.caseId } : {}),
  ...(r.certification !== ARCHITECT ? { cert: r.certification } : {}),
});
