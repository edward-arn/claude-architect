// Pure study-recommendation rules (type-only imports) so they can be unit tested with `node --test`.
import type { Question, Domain } from './exam';

/** One graded answer. Pass them oldest first: the last one of a question is its current state. */
export type Graded = { questionId: string; correct: boolean };
export type Status = 'none' | 'few' | 'study' | 'reinforce' | 'good';

/** Below this many answers the percentage says too little. */
export const MIN_ANSWERS = 5;
const GOOD = 0.85;

/** Share of correct answers that matches the passing score on the linear 100-1000 scale. */
export const targetRate = (passingScore: number) => (passingScore - 100) / 900;

function status(correct: number, total: number, target: number): Status {
  if (!total) return 'none';
  if (total < MIN_ANSWERS) return 'few';
  const rate = correct / total;
  return rate < target ? 'study' : rate < GOOD ? 'reinforce' : 'good';
}

/** Estimated error rate, pulled towards 50% while there are few answers. */
const gap = (correct: number, total: number) => 1 - (correct + 1) / (total + 2);

export function buildFeedback(bank: Question[], domains: Domain[], answers: Graded[], passingScore = 720) {
  const byId = new Map(bank.map(q => [q.id, q]));
  const known = answers.filter(a => byId.has(a.questionId));
  const latest = new Map(known.map(a => [a.questionId, a.correct]));
  const misses = new Map<string, number>();
  for (const a of known) if (!a.correct) misses.set(a.questionId, (misses.get(a.questionId) || 0) + 1);
  const target = targetRate(passingScore);

  const measure = (match: (q: Question) => boolean) => {
    const mine = known.filter(a => match(byId.get(a.questionId)!));
    return {
      total: mine.length,
      correct: mine.filter(a => a.correct).length,
      pending: [...latest].filter(([id, ok]) => !ok && match(byId.get(id)!)).length,
    };
  };

  const topics = [...new Set(bank.map(q => q.topic))].map(id => {
    const sample = bank.find(q => q.topic === id)!;
    const m = measure(q => q.topic === id);
    const weight = domains.find(d => d.id === sample.domain)?.weight ?? 0;
    // Questions still wrong come first, then the ones missed most often.
    const wrong = [...misses].filter(([qid]) => byId.get(qid)!.topic === id)
      .map(([qid, times]) => ({ q: byId.get(qid)!, times, pending: !latest.get(qid) }))
      .sort((a, b) => Number(b.pending) - Number(a.pending) || b.times - a.times);
    return {
      topic: id, domain: sample.domain, ...m, status: status(m.correct, m.total, target),
      score: gap(m.correct, m.total) * weight * (sample.priority === 'high' ? 1.25 : 1),
      wrong: wrong.map(({ q, times, pending }) => ({
        id: q.id, times, pending, question: q.question, key_concept: q.key_concept, common_trap: q.common_trap,
        pt: { question: q.pt.question, key_concept: q.pt.key_concept, common_trap: q.pt.common_trap },
      })),
    };
  });

  const byDomain = domains.map(d => {
    const m = measure(q => q.domain === d.id);
    return { domain: d.id, weight: d.weight, ...m, status: status(m.correct, m.total, target), score: gap(m.correct, m.total) * d.weight };
  });

  const all = measure(() => true);
  return {
    target, minAnswers: MIN_ANSWERS, total: all.total, correct: all.correct, pending: all.pending,
    domains: byDomain,
    /** Domains that deserve more study: below the passing line first, then by exam weight times error rate. */
    priorities: byDomain.filter(d => d.status === 'study' || d.status === 'reinforce')
      .sort((a, b) => Number(b.status === 'study') - Number(a.status === 'study') || b.score - a.score).map(d => d.domain),
    /** Topics with misses that are not yet mastered; those with questions still wrong come first. */
    topics: topics.filter(x => x.wrong.length && x.status !== 'good')
      .sort((a, b) => Number(b.pending > 0) - Number(a.pending > 0) || b.score - a.score),
  };
}
