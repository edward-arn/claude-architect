import React, { useEffect, useState } from 'react';
import { request } from './api';
import { current } from './content';
import Official from './Official';
import { rich } from './Explanation';
import { lang, t } from './i18n';

type Status = 'none' | 'few' | 'study' | 'reinforce' | 'good';
type Measure = { total: number; correct: number; pending: number; status: Status };
type Texts = { question: string; key_concept: string; common_trap: string };
type Data = {
  target: number; minAnswers: number; total: number; correct: number; pending: number; priorities: number[]; studied: string[];
  official: { score: number; takenAt: string } | null;
  domains: (Measure & { domain: number; weight: number; official: number | null })[];
  topics: (Measure & { topic: string; domain: number; official: number | null; wrong: (Texts & { id: string; times: number; pending: boolean; pt: Texts })[] })[];
};
type Domain = { id: number; name: string; name_pt: string };

const TOPICS_SHOWN = 6;
/** The plan session draws from this many top-ranked topics (same number as the backend). */
const PLAN_TOPICS = 8;
const WRONG_SHOWN = 3;
const percent = (m: Measure) => m.total ? Math.round(m.correct / m.total * 100) : 0;
const label = (s: Status) => ({ none: t('sem respostas', 'no answers'), few: t('poucas respostas', 'few answers'), study: t('estudar', 'study'), reinforce: t('reforçar', 'reinforce'), good: t('bom', 'good') })[s];
const Tag = ({ status }: { status: Status }) => <span className={'tag ' + status}>{label(status)}</span>;

export default function Feedback({ domains, passing, openTopic, practice, review, plan }: { domains: Domain[]; passing: number; openTopic: (topic: string) => void; practice: () => void; review: () => void; plan: () => void }) {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState('');
  const load = () => { setFailed(''); request('feedback').then(setData).catch((e: Error) => setFailed(e.message)); };
  useEffect(load, []);
  const name = (id: number) => { const d = domains.find(d => d.id === id); return d ? t(d.name_pt, d.name) : String(id); };
  const title = (id: string) => current(lang).domains.flatMap(d => d.topics).find(x => x.id === id)?.title || id;

  if (failed) return <p className="warning" role="alert">{t('Não foi possível carregar o feedback: ', 'Could not load the feedback: ')}{failed} <button className="text-button" onClick={load}>{t('Tentar de novo', 'Try again')}</button></p>;
  if (!data) return <p>{t('Carregando…', 'Loading…')}</p>;
  const head = <><p className="eyebrow">{t('MEU FEEDBACK', 'MY FEEDBACK')}</p><h1>{t('O que estudar agora', 'What to study now')}</h1></>;
  const official = <Official domains={domains} passing={passing} changed={load} />;
  if (!data.total && !data.official) return <>{head}<section className="card"><p>{t('Ainda não há respostas suas. Faça um simulado ou uma prova e volte aqui.', 'You have no answers yet. Take a practice test or an exam and come back.')}</p><div className="question-actions"><button className="primary" onClick={practice}>{t('Ir para Simulados e Provas →', 'Go to practice and exams →')}</button></div></section>{official}</>;

  const target = Math.round(data.target * 100);
  const untested = data.domains.filter(d => d.total < data.minAnswers);
  const reported = (p: number | null) => p === null ? '' : ' ' + t(`Na prova real: ${p}%.`, `In the real exam: ${p}%.`);
  const priority = (id: number) => {
    const d = data.domains.find(x => x.domain === id)!;
    const weakest = data.topics.filter(x => x.domain === id).slice(0, 3).map(x => `${x.topic} ${title(x.topic)}`);
    const line = d.status === 'study'
      ? t(`abaixo dos ${target}% que equivalem à nota de corte`, `below the ${target}% that matches the passing score`)
      : t(`acima do corte de ${target}%, mas com pouca folga`, `above the ${target}% passing line, but without much margin`);
    return <li key={id}>
      <h3>D{id} · {name(id)} <Tag status={d.status} /></h3>
      <p>{d.official === null ? t(`Você acertou ${d.correct} de ${d.total} (${percent(d)}%), ${line}.`, `You got ${d.correct} of ${d.total} (${percent(d)}%), ${line}.`)
        : d.total ? t(`Somando o treino (${d.correct} de ${d.total}) e a prova real (${d.official}%), você está ${line}.`, `Taking practice (${d.correct} of ${d.total}) and the real exam (${d.official}%) together, you are ${line}.`)
        : t(`Na prova real você acertou ${d.official}%, ${line}.`, `You got ${d.official}% in the real exam, ${line}.`)} {t(`Este domínio vale ${d.weight}% da prova.`, `This domain is ${d.weight}% of the exam.`)}
        {d.pending > 0 && ' ' + t(`Questões cuja última resposta foi errada: ${d.pending}.`, `Questions whose latest answer was wrong: ${d.pending}.`)}</p>
      {weakest.length > 0 && <p><b>{t('Comece por', 'Start with')}:</b> {weakest.join(' · ')}</p>}
    </li>;
  };

  return <>
    {head}
    <p>{t(`Base: ${data.total} respostas em simulados, provas, estudo e revisão (${data.correct} certas). Questões em branco e o mini-teste do guia não contam.`,
      `Based on ${data.total} answers in practice tests, exams, study and review (${data.correct} correct). Blank questions and the guide mini-quiz do not count.`)}{data.official && ' ' + t('O último resultado da prova real também pesa nas prioridades.', 'The latest real exam result also weighs on the priorities.')}</p>

    <section className="card"><h2>{t('Áreas que merecem mais estudo', 'Areas that deserve more study')}</h2>
      {data.priorities.length ? <ol className="priorities">{data.priorities.map(priority)}</ol>
        : <p>{data.domains.some(d => d.status === 'good') ? t('Nenhum domínio com respostas suficientes está abaixo de 85%.', 'No domain with enough answers is below 85%.') : t(`Ainda não há respostas suficientes para apontar uma área (mínimo de ${data.minAnswers} por domínio).`, `Not enough answers yet to point at an area (at least ${data.minAnswers} per domain).`)}</p>}
      {untested.length > 0 && <p><b>{t('Poucas respostas no app', 'Few answers in the app')}:</b> {untested.map(d => `D${d.domain} ${name(d.domain)} (${d.total}/${data.minAnswers})`).join(' · ')}</p>}
      <div className="question-actions">{data.pending > 0 && <button className="primary" onClick={review}>{t(`Revisar questões erradas (${data.pending}) →`, `Review missed questions (${data.pending}) →`)}</button>}<button onClick={practice}>{t('Fazer simulado ou prova', 'Take a practice test or exam')}</button></div>
    </section>

    <section className="card"><h2>{t('Todos os domínios', 'All domains')}</h2>
      {data.domains.map(d => <div className="bar-row" key={d.domain}><span>D{d.domain} · {name(d.domain)} <Tag status={d.status} /></span><div className="mini-track"><div style={{ width: percent(d) + '%' }} /></div><b>{d.total ? `${percent(d)}% (${d.correct}/${d.total})` : '—'}</b></div>)}
    </section>

    {official}

    {data.topics.length > 0 && <section className="card"><h2>{t('Plano de revisão', 'Review plan')}</h2>
      <p>{t('Ordem de estudo pelos temas mais urgentes: erros no app e resultado da prova real, ponderados pelo peso do domínio. Estude o tema no guia e depois faça o simulado do plano.', 'Study order by the most urgent topics: mistakes in the app and the real exam result, weighted by domain weight. Study the topic in the guide, then take the plan practice test.')}</p>
      <ol>{data.topics.slice(0, PLAN_TOPICS).map(x => <li key={x.topic}><button className="text-button" onClick={() => openTopic(x.topic)}>{x.topic} · {title(x.topic)}</button>{x.official !== null && ` · ${t('prova real', 'real exam')} ${x.official}%`}{x.total > 0 && ` · ${t('app', 'app')} ${percent(x)}%`}{data.studied.includes(x.topic) && ` · ${t('marcado como estudado', 'marked as studied')}`}</li>)}</ol>
      <div className="question-actions"><button className="primary" onClick={plan}>{t('Simulado do plano →', 'Plan practice test →')}</button></div></section>}

    {data.topics.length > 0 && <section><h2>{t('Tópicos para revisar, e por quê', 'Topics to review, and why')}</h2>
      {data.topics.slice(0, TOPICS_SHOWN).map(x => <article className="card" key={x.topic}>
        <h3>{x.topic} · {title(x.topic)}</h3>
        <p>{x.total > 0 ? t(`Acertos: ${x.correct} de ${x.total} (${percent(x)}%).`, `Correct: ${x.correct} of ${x.total} (${percent(x)}%).`) : t('Você ainda não praticou este tema aqui.', 'You have not practiced this topic here yet.')}{reported(x.official)}
          {x.wrong.length > 0 && data.studied.includes(x.topic) && ' ' + t('Você marcou este tema como estudado, mas ainda há erros: vale reler.', 'You marked this topic as studied but still miss questions: worth reading again.')}</p>
        {x.wrong.slice(0, WRONG_SHOWN).map(w => { const text = lang === 'pt' ? w.pt : w; return <details className="miss" key={w.id}>
          <summary>{rich(text.question)} <small>({t(`erros: ${w.times}`, `misses: ${w.times}`)}{!w.pending && t(', acertada depois', ', answered right later')})</small></summary>
          <p><b>{t('Conceito-chave', 'Key concept')}:</b> {rich(text.key_concept)}</p>
          <p><b>{t('Pegadinha comum', 'Common trap')}:</b> {rich(text.common_trap)}</p>
        </details>; })}
        {x.wrong.length > WRONG_SHOWN && <p>{t(`Outras questões erradas neste tema: ${x.wrong.length - WRONG_SHOWN}.`, `Other missed questions in this topic: ${x.wrong.length - WRONG_SHOWN}.`)}</p>}
        <div className="question-actions"><button onClick={() => openTopic(x.topic)}>{t('Estudar este tema →', 'Study this topic →')}</button></div>
      </article>)}
    </section>}
  </>;
}
