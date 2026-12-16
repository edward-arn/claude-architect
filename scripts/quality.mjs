// Checks that a question cannot be answered by its form alone. On the real exam every option
// is plausible; a bank with tells trains the wrong skill: eliminating the absurd one.

const ABSOLUTE = /\b(always|never|only|entirely|every|all|guarantees?)\b/i;
const mean = list => list.reduce((a, b) => a + b, 0) / list.length;

export const LIMITS = {
  'long-correct': 0.10,     // share of questions whose right option is >25% longer than the wrong ones
  'short-distractor': 0.10, // share with a wrong option under half the length of the longest option
  'absolute-tell': 0.15,    // share where only wrong options use words like "always" or "never"
  'short-stem': 0.10,       // share of medium and hard questions with a stem under 160 characters
  guess: 0.30,              // accuracy of "drop absolute words, then pick the longest"
  shortest: 0.35,           // accuracy of "pick the shortest", in the language where it works best
};

/** Tells found in one question (English text, which is what the checks were calibrated on). */
export function tells(q) {
  const entries = Object.entries(q.options);
  const right = entries.filter(([k]) => q.correct.includes(k)).map(([, v]) => v);
  const wrong = entries.filter(([k]) => !q.correct.includes(k)).map(([, v]) => v);
  const longest = Math.max(...entries.map(([, v]) => v.length));
  const out = [];
  if (mean(right.map(v => v.length)) / mean(wrong.map(v => v.length)) > 1.25) out.push('long-correct');
  if (wrong.some(v => v.length < longest * 0.5)) out.push('short-distractor');
  if (wrong.some(v => ABSOLUTE.test(v)) && !right.some(v => ABSOLUTE.test(v))) out.push('absolute-tell');
  if (q.difficulty !== 'easy' && q.question.length < 160) out.push('short-stem');
  return out;
}

/** The test-wise guess: ignore options with absolute words, then take the longest. */
export function guess(q) {
  const entries = Object.entries(q.options);
  const kept = entries.filter(([, v]) => !ABSOLUTE.test(v));
  return (kept.length ? kept : entries).sort((a, b) => b[1].length - a[1].length)[0][0];
}

/** Share of questions whose right option is the shortest one. */
const shortest = (questions, options) => questions.filter(q => {
  const entries = Object.entries(options(q));
  return entries.sort((a, b) => a[1].length - b[1].length)[0][0] === q.correct[0];
}).length / questions.length;

/** Aggregate report for the bank, with the limits that fail validation. */
export function report(bank) {
  const flagged = Object.fromEntries(bank.map(q => [q.id, tells(q)]).filter(([, t]) => t.length));
  const share = name => {
    const pool = name === 'short-stem' ? bank.filter(q => q.difficulty !== 'easy') : bank;
    return pool.filter(q => flagged[q.id]?.includes(name)).length / pool.length;
  };
  const single = bank.filter(q => q.correct.length === 1);
  const rates = {
    'long-correct': share('long-correct'), 'short-distractor': share('short-distractor'),
    'absolute-tell': share('absolute-tell'), 'short-stem': share('short-stem'),
    guess: single.filter(q => guess(q) === q.correct[0]).length / single.length,
    shortest: Math.max(shortest(single, q => q.options), shortest(single, q => q.pt?.options ?? q.options)),
  };
  const failures = Object.entries(LIMITS).filter(([k, limit]) => rates[k] > limit).map(([k, limit]) => `${k} ${(rates[k] * 100).toFixed(0)}% (limit ${limit * 100}%)`);
  return { flagged, rates, failures };
}
