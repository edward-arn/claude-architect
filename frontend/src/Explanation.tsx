import React, { useState } from 'react';
import { lang, t } from './i18n';

export type Texts = { explanation_correct: string; explanation_wrong: Record<string, string>; key_concept: string; memory_tip: string; common_trap: string };
export type Solution = { pt: Texts; correct: string[]; explanation_correct: string; explanation_wrong: Record<string, string>; key_concept: string; memory_tip: string; common_trap: string; references: string[] };
export type Question = { pt: { question: string; options: Record<string, string> }; id: string; domain: number; scenario: string; difficulty: string; high_yield: boolean; status: string; question: string; options: Record<string, string>; choose: number; selected: string[]; marked: boolean; isCorrect: boolean | null; solution: Solution | null };

/** Renders `code` spans written with backticks; the bank uses no other markup. */
export const rich = (text: string) => text.split(/(`[^`]+`)/g).map((part, i) => part.startsWith('`') && part.endsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : part);

export function Explanation({ q, brief }: { q: Question; brief: boolean }) {
  const s = q.solution!;
  const x: Texts = lang === 'pt' ? s.pt : s;
  const [full, setFull] = useState(!brief);
  return <aside className={'correction ' + (q.isCorrect ? 'correct' : 'wrong')} role="status">
    <h3>{q.isCorrect ? t('✓ Você acertou!', '✓ Correct!') : q.selected.length ? t('✕ Você errou!', '✕ Incorrect') : t('✕ Não respondida', '✕ Not answered')}</h3>
    <p>{t('Sua resposta', 'Your answer')}: <b>{q.selected.join(', ') || '—'}</b> · {t('Correta', 'Correct')}: <b>{s.correct.join(', ')}</b></p>
    {q.status === 'needs_review' && <p className="warning">needs_review: {t('as fontes divergem ou o ponto não foi confirmado integralmente. Confira as referências.', 'sources diverge or the point was not fully confirmed. Check the references.')}</p>}
    <section><h4>{t('Por que a resposta certa está certa', 'Why the correct answer is right')}</h4><p>{rich(x.explanation_correct)}</p></section>
    {full ? <section>
      <h4>{t('Por que as outras estão erradas', 'Why the other options are wrong')}</h4>{Object.entries(x.explanation_wrong).sort().map(([letter, text]) => <p key={letter} className={q.selected.includes(letter) ? 'chosen-wrong' : ''}><b>{letter}.</b> {rich(text)}</p>)}
      <h4>{t('Conceito-chave', 'Key concept')}</h4><p>{rich(x.key_concept)}</p>
      <h4>{t('Pegadinha comum', 'Common trap')}</h4><p>{rich(x.common_trap)}</p>
    </section> : <button className="text-button" onClick={() => setFull(true)}>{t('Ver explicação completa', 'Show full explanation')}</button>}
    <section><h4>{t('Dica para memorizar', 'Memory tip')}</h4><p>{rich(x.memory_tip)}</p></section>
    <p className="sources">{t('Referências', 'References')}: {s.references.map((url, i) => <a href={url} key={url} title={url} target="_blank" rel="noreferrer">[{i + 1}]</a>)}</p>
  </aside>;
}
