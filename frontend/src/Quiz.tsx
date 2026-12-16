import React, { useState } from 'react';
import { Explanation, Question, rich } from './Explanation';
import { lang, t } from './i18n';

const SIZE = 3;
type Item = Question & { context: { name: string; name_pt: string; context: string; context_pt: string } | null };

/** Random pick that prefers questions not shown in the previous round. */
function draw(all: Item[], previous: Item[]) {
  const random = (list: Item[]) => list.map(q => [Math.random(), q] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return [...random(all.filter(q => !previous.includes(q))), ...random(previous)].slice(0, SIZE);
}

/** Three questions from the bank about one topic, graded in the browser; nothing is saved. */
export default function Quiz({ topic }: { topic: string }) {
  const [all, setAll] = useState<Item[] | null>(null);
  const [round, setRound] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [hits, setHits] = useState(0);
  const [failed, setFailed] = useState(false);

  const start = (questions: Item[], previous: Item[]) => { setRound(draw(questions, previous)); setIndex(0); setSelected([]); setAnswered(false); setHits(0); };
  async function load() {
    setFailed(false);
    try {
      const response = await fetch('/api/quiz/' + topic);
      if (!response.ok) throw Error(response.statusText);
      const questions: Item[] = await response.json();
      setAll(questions); start(questions, []);
    } catch { setFailed(true); }
  }

  const q = round[index];
  const solution = q?.solution;
  const right = (picked: string[]) => !!solution && picked.length === solution.correct.length && picked.every(l => solution.correct.includes(l));
  const grade = (picked: string[]) => { setSelected(picked); setAnswered(true); if (right(picked)) setHits(h => h + 1); };
  function pick(letter: string) {
    if (q.choose === 1) grade([letter]);
    else if (selected.includes(letter)) setSelected(selected.filter(l => l !== letter));
    else if (selected.length < q.choose) setSelected([...selected, letter]);
  }
  const next = () => { setIndex(index + 1); setSelected([]); setAnswered(false); };
  const text = q && (lang === 'pt' ? q.pt : q);

  return <details className="quiz" onToggle={e => { if (e.currentTarget.open && !all) load(); }}>
    <summary>{t('Vamos testar seus conhecimentos?', 'Shall we test your knowledge?')}</summary>
    {failed ? <p role="alert">{t('Não foi possível carregar as perguntas.', 'Could not load the questions.')} <button onClick={load}>{t('Tentar de novo', 'Try again')}</button></p>
      : !all ? <p>{t('Carregando…', 'Loading…')}</p>
      : !round.length ? <p>{t('Ainda não há perguntas para este tema.', 'There are no questions for this topic yet.')}</p>
      : !q ? <div role="status">
        <h3>{t(`Você acertou ${hits} de ${round.length}`, `You got ${hits} of ${round.length}`)}</h3>
        <p className="quiz-count">{t('Treino rápido: não entra no histórico dos simulados.', 'Quick practice: it is not added to your history.')}</p>
        <div className="question-actions"><button className="primary" onClick={() => start(all, round)}>{all.length > SIZE ? t('Outras perguntas', 'Other questions') : t('Tentar de novo', 'Try again')}</button></div>
      </div>
      : <div>
        <p className="quiz-count">{t('Pergunta', 'Question')} {index + 1} {t('de', 'of')} {round.length}{q.context && <> · {t('Cenário', 'Scenario')}: {t(q.context.name_pt, q.context.name)}. {t(q.context.context_pt, q.context.context)}</>}</p>
        <p className="question-prose">{rich(text.question)}</p>
        {q.choose > 1 && <p className="choose">{t(`Marque ${q.choose} respostas.`, `Select ${q.choose} answers.`)}</p>}
        <div className="alternative-list" role="group" aria-label={t('Alternativas', 'Options')}>{Object.entries(text.options).sort().map(([letter, option]) => {
          const state = answered ? (solution!.correct.includes(letter) ? ' right' : selected.includes(letter) ? ' missed' : '') : selected.includes(letter) ? ' selected' : '';
          return <button className={'alternative' + state} key={letter} aria-pressed={selected.includes(letter)} onClick={() => pick(letter)} disabled={answered}><span className="letter">{letter}</span><span>{rich(option)}</span></button>;
        })}</div>
        {!answered && q.choose > 1 && <div className="question-actions"><button className="primary" disabled={selected.length !== q.choose} onClick={() => grade(selected)}>{t('Confirmar resposta', 'Confirm answer')}</button></div>}
        {answered && <>
          <Explanation key={q.id} q={{ ...q, selected, isCorrect: right(selected) }} brief={false} />
          <div className="question-actions"><button className="primary" onClick={next}>{index + 1 < round.length ? t('Próxima pergunta →', 'Next question →') : t('Ver placar', 'See score')}</button></div>
        </>}
      </div>}
  </details>;
}
