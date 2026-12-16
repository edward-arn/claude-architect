import React, { useEffect, useState } from 'react';
import { request } from './api';
import { current } from './content';
import { lang, t } from './i18n';

type Percents = Record<string, number>;
type Result = { id: number; takenAt: string; score: number; domains: Percents; topics: Percents };
type Domain = { id: number; name: string; name_pt: string };

const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10); };
/** '67' -> 67. Blank fields are simply not sent. */
const filled = (values: Record<string, string>): Percents => Object.fromEntries(Object.entries(values).filter(([, v]) => v.trim() !== '').map(([k, v]) => [k, Number(v)]));

/** Real exam results typed in by the user. They stay in the local database and steer the feedback. */
export default function Official({ domains, passing, changed }: { domains: Domain[]; passing: number; changed: () => void }) {
  const [results, setResults] = useState<Result[]>([]);
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(today);
  const [score, setScore] = useState('');
  const [byDomain, setByDomain] = useState<Record<string, string>>({});
  const [byTopic, setByTopic] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => request('official').then(setResults).catch((e: Error) => setFailed(e.message));
  useEffect(() => { load(); }, []);
  const topics = current(lang).domains.flatMap(d => d.topics);

  async function act(action: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true); setFailed('');
    try { await action(); setOpen(false); setScore(''); setByDomain({}); setByTopic({}); await load(); changed(); }
    catch (e: any) { setFailed(e.message); } finally { setBusy(false); }
  }
  const save = (event: React.FormEvent) => { event.preventDefault(); act(() => request('official', { takenAt: date, score: Number(score), domains: filled(byDomain), topics: filled(byTopic) })); };
  const percent = (key: string, label: string, values: Record<string, string>, set: (v: Record<string, string>) => void) =>
    <label className="percent" key={key}><span>{label}</span><input type="number" inputMode="numeric" min={0} max={100} step={1} value={values[key] ?? ''} placeholder="%" onChange={e => set({ ...values, [key]: e.target.value })} /></label>;

  return <section className="card official"><h2>{t('Resultado da prova real', 'Real exam result')}</h2>
    {!results.length && <p>{t('Já fez a prova? Registre o resultado, e o feedback passa a priorizar os temas em que você foi pior.', 'Already took the exam? Record the result and the feedback will prioritize your weakest topics.')}</p>}
    {results.length > 0 && <ul>{results.map(r => <li key={r.id}><b>{r.score}</b> {t('em', 'on')} {new Date(r.takenAt).toLocaleDateString(t('pt-BR', 'en-US'), { timeZone: 'UTC' })} · {r.score >= passing ? t('aprovado', 'passed') : t(`faltaram ${passing - r.score} pontos`, `${passing - r.score} points short`)} <button className="text-button" disabled={busy} onClick={() => { if (window.confirm(t('Apagar este resultado?', 'Delete this result?'))) act(() => request('official/' + r.id, undefined, 'DELETE')); }}>{t('Apagar', 'Delete')}</button></li>)}</ul>}
    {!open ? <div className="question-actions"><button onClick={() => setOpen(true)}>{t('Registrar resultado', 'Record a result')}</button></div>
      : <form onSubmit={save}>
        <div className="filters"><label className="field">{t('Data da prova', 'Exam date')}<input type="date" required max={today()} value={date} onChange={e => setDate(e.target.value)} /></label>
          <label className="field">{t('Nota (100 a 1000)', 'Score (100 to 1000)')}<input type="number" required min={100} max={1000} step={1} value={score} onChange={e => setScore(e.target.value)} /></label></div>
        <h3>{t('Acerto por domínio (%)', 'Percent correct by domain')}</h3>
        <p>{t('Confira pelos objetivos listados, não só pelo título do domínio: os dois podem não combinar.', 'Check the listed objectives, not just the domain heading: the two may not match.')}</p>
        {domains.map(d => percent(String(d.id), `D${d.id} · ${t(d.name_pt, d.name)}`, byDomain, setByDomain))}
        <details><summary>{t('Acerto por tema (opcional, deixa o feedback mais preciso)', 'Percent correct by topic (optional, makes the feedback more precise)')}</summary>
          <p>{t('Associe cada objetivo do relatório ao tema mais próximo. Se houver mais de um, use a média.', 'Match each objective in the report to the closest topic. If there are several, use the average.')}</p>
          {topics.map(x => percent(x.id, `${x.id} · ${x.title}`, byTopic, setByTopic))}</details>
        <div className="question-actions"><button type="button" onClick={() => setOpen(false)}>{t('Cancelar', 'Cancel')}</button><button className="primary" disabled={busy}>{t('Salvar resultado', 'Save result')}</button></div>
      </form>}
    {failed && <p className="warning" role="alert">{failed}</p>}
    <p><small>{t('Fica só no banco deste computador. Como não há senha, quem acessar o app na sua rede pode ver.', 'Kept only in the database on this computer. There is no password, so anyone who reaches the app on your network can see it.')}</small></p>
  </section>;
}
