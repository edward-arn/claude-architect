import React, { useEffect, useState } from 'react';
import { request } from './api';
import { Cert } from './cert';
import { t } from './i18n';

type Item = { id: Cert; code: string; name: string; audience: string; audience_pt: string; exam: { questions: number; minutes: number; passingScore: number }; domains: number; questions: number };

/** Shown after the user is chosen. Progress, history and feedback are kept apart for each certification. */
export default function Certifications({ name, choose }: { name: string; choose: (cert: Cert) => void }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState('');
  const load = () => { setFailed(''); request('certifications').then(setItems).catch((e: Error) => setFailed(e.message)); };
  useEffect(load, []);
  return <>
    <p className="eyebrow">{t('OLÁ', 'HELLO')}, {name.toUpperCase()}</p><h1>{t('Qual certificação você vai estudar?', 'Which certification are you studying for?')}</h1>
    <p>{t('Cada uma tem conteúdo, simulados, histórico e feedback próprios. Você pode trocar quando quiser.', 'Each one has its own content, practice tests, history and feedback. You can switch at any time.')}</p>
    {failed ? <p className="warning" role="alert">{t('Não foi possível carregar: ', 'Could not load: ')}{failed} <button className="text-button" onClick={load}>{t('Tentar de novo', 'Try again')}</button></p>
      : !items ? <p>{t('Carregando…', 'Loading…')}</p>
      : <div className="landing certs">{items.map(c => <button key={c.id} onClick={() => choose(c.id)}>
        <small className="eyebrow">{c.code}</small>
        <strong>{c.name.replace('Claude Certified ', '')}</strong>
        <span>{t(c.audience_pt, c.audience)}</span>
        <span>{t(`Prova: ${c.exam.questions} questões, ${c.exam.minutes} min, corte ${c.exam.passingScore}. Aqui: ${c.domains} domínios e ${c.questions} questões originais.`,
          `Exam: ${c.exam.questions} questions, ${c.exam.minutes} min, passing score ${c.exam.passingScore}. Here: ${c.domains} domains and ${c.questions} original questions.`)}</span>
        <em>{t('Estudar esta →', 'Study this one →')}</em>
      </button>)}</div>}
  </>;
}
