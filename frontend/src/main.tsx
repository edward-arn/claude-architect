import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import Content from './Content';
import Feedback from './Feedback';
import Login from './Login';
import Certifications from './Certifications';
import { Cert, cert, setCert } from './cert';
import { User, forget, remembered, request } from './api';
import { Explanation, Question, rich } from './Explanation';
import { Lang, lang, setLang, t } from './i18n';
import { current } from './content';

type Group = { correct: number; total: number };
type Result = { correct: number; total: number; score: number; passed: boolean; byDomain: Record<string, Group>; byScenario: Record<string, Group>; byTopic?: Record<string, Group> };
type Mode = 'exam' | 'simulado' | 'study' | 'review' | 'plan';
type Attempt = { id: number; mode: Mode; finished: boolean; result: Result | null; remainingSeconds: number | null; questions: Question[] };
type Meta = { code: string; domains: { id: number; name: string; name_pt: string; weight: number }[]; scenarios: { id: string; name: string; context: string; name_pt: string; context_pt: string }[]; exam: { questions: number; minutes: number; passingScore: number }; questions: { id: string; domain: number; scenario: string; difficulty: string; high_yield: boolean }[] };
type Overview = { domains: Record<string, Group>; wrong: number; open: { id: number; mode: Mode; size: number; answered: number }[]; history: { id: number; mode: Mode; startedAt: string; finishedAt: string | null; size: number; answered: number; correct: number; byDomain: Record<string, Group>; score: number | null; passed: boolean | null }[] };
type StudySet = { flashcards: { domain: number; front: string; back: string }[]; cheatsheets: { domain: number; sections: { title: string; points: string[] }[] }[] };
type Study = Record<Lang, StudySet>;
type Page = { name: 'home' } | { name: 'practice' } | { name: 'content'; topic?: string } | { name: 'feedback' } | { name: 'attempt'; attempt: Attempt } | { name: 'flashcards' } | { name: 'cheatsheet' };

const modeLabel = (mode: Mode) => ({ exam: t('Prova', 'Exam'), simulado: t('Simulado', 'Practice test'), study: t('Estudo', 'Study'), review: t('Revisão de erros', 'Mistake review'), plan: t('Simulado do plano', 'Plan practice test') })[mode];
const level = (d: string) => ({ easy: t('fácil', 'easy'), medium: t('média', 'medium'), hard: t('difícil', 'hard') } as Record<string, string>)[d] || d;
const dName = (d: Meta['domains'][number]) => t(d.name_pt, d.name);
const sName = (s: Meta['scenarios'][number]) => t(s.name_pt, s.name);

const percent = (g?: Group) => g && g.total ? Math.round(g.correct / g.total * 100) : null;
const clock = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');
function Bars({ rows }: { rows: { label: string; group?: Group }[] }) {
  return <>{rows.map(r => <div className="bar-row" key={r.label}><span>{r.label}</span><div className="mini-track"><div style={{ width: (percent(r.group) || 0) + '%' }} /></div><b>{percent(r.group) === null ? '—' : `${percent(r.group)}% (${r.group!.correct}/${r.group!.total})`}</b></div>)}</>;
}

/** Topics with the lowest accuracy in this attempt, each linked to its page in the study guide. */
function WeakTopics({ byTopic, open }: { byTopic?: Record<string, Group>; open: (topic: string) => void }) {
  const titles = Object.fromEntries(current(lang).domains.flatMap(d => d.topics).map(x => [x.id, x.title]));
  const weak = Object.entries(byTopic || {}).filter(([, g]) => g.correct < g.total)
    .sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total || b[1].total - a[1].total).slice(0, 6);
  if (!weak.length) return null;
  return <section className="card"><h2>{t('O que estudar agora', 'What to study now')}</h2>
    <p>{t('Temas com menor acerto nesta tentativa. Abra o tema no guia e faça as questões comentadas do fim da página.', 'Topics with the lowest accuracy in this attempt. Open the topic in the guide and do the worked questions at the end of the page.')}</p>
    <Bars rows={weak.map(([id, group]) => ({ label: `${id} ${titles[id] ?? ''}`, group }))} />
    <p>{weak.map(([id]) => <button key={id} className="badge link" onClick={() => open(id)}>{t('Estudar', 'Study')} {id} →</button>)}</p>
  </section>;
}

function AttemptView({ initial, meta, home, openTopic }: { initial: Attempt; meta: Meta; home: () => void; openTopic: (topic: string) => void }) {
  const [attempt, setAttempt] = useState(initial);
  const [index, setIndex] = useState(() => { const i = initial.questions.findIndex(q => !q.selected.length); return initial.finished || i < 0 ? 0 : i; });
  const [draft, setDraft] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(initial.remainingSeconds);
  const [showResult, setShowResult] = useState(initial.finished);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const exam = attempt.mode === 'exam';
  const q = attempt.questions[index];
  const scenario = meta.scenarios.find(s => s.id === q.scenario);
  const answered = attempt.questions.filter(x => x.selected.length === x.choose).length;
  const domainName = (id: string | number) => { const d = meta.domains.find(d => d.id === Number(id)); return d ? dName(d) : String(id); };
  const text = lang === 'pt' ? q.pt : q;

  const finish = useCallback(async (auto = false) => {
    if (!auto && !window.confirm(t(`Encerrar agora? ${answered} de ${attempt.questions.length} respondidas.`, `Finish now? ${answered} of ${attempt.questions.length} answered.`))) return;
    try { setAttempt(await request(`attempts/${attempt.id}/finish`, {})); setShowResult(true); setIndex(0); window.scrollTo(0, 0); }
    catch (error: any) { setNotice(t('Falha ao encerrar: ', 'Could not finish: ') + error.message); if (auto) setTimeout(() => finishRef.current(true), 5000); }
  }, [attempt.id, attempt.questions.length, answered]);
  const finishRef = useRef(finish);
  finishRef.current = finish;

  // Counts down against a fixed end time so that throttled background tabs do not drift.
  useEffect(() => {
    if (initial.remainingSeconds === null) return;
    const end = Date.now() + initial.remainingSeconds * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) { clearInterval(timer); finishRef.current(true); }
    }, 500);
    return () => clearInterval(timer);
  }, [initial]);

  async function save(selected: string[], marked: boolean) {
    if (busy) return;
    setBusy(true); setNotice('');
    try { setAttempt(await request(`attempts/${attempt.id}/answers`, { questionId: q.id, selected, marked })); }
    catch (error: any) {
      setNotice(t('Falha ao salvar: ', 'Could not save: ') + error.message);
      request('attempts/' + attempt.id).then(a => { setAttempt(a); if (a.finished) setShowResult(true); }).catch(() => {});
    } finally { setBusy(false); }
  }
  const locked = attempt.finished || !!q.solution;
  const selected = !exam && !locked && q.choose > 1 ? draft : q.selected;
  function pick(letter: string) {
    let next: string[];
    if (q.choose === 1) next = [letter];
    else if (selected.includes(letter)) next = selected.filter(l => l !== letter);
    else if (selected.length < q.choose) next = [...selected, letter];
    else { setNotice(t(`Marque no máximo ${q.choose}. Desmarque uma para trocar.`, `Pick at most ${q.choose}. Unselect one to change.`)); return; }
    // Practice modes grade immediately, so multiple-response items wait for "Confirmar".
    if (!exam && q.choose > 1) setDraft(next); else save(next, q.marked);
  }
  function go(i: number) { setIndex(i); setDraft([]); setNotice(''); window.scrollTo(0, 0); }

  const visible = attempt.questions.map((x, i) => ({ x, i })).filter(({ x }) => !onlyWrong || !x.isCorrect);
  const position = visible.findIndex(v => v.i === index);

  if (showResult && attempt.result) {
    const r = attempt.result;
    return <>
      <div className="question-top"><div><p className="eyebrow">{modeLabel(attempt.mode).toUpperCase()} · {t('RESULTADO', 'RESULT')}</p><h1>{exam ? (r.passed ? t('Aprovado', 'Passed') : t('Reprovado', 'Not passed')) : t('Sessão encerrada', 'Session finished')}</h1><span>{r.correct} {t('de', 'of')} {r.total} {t('corretas', 'correct')}{exam && ` · ${t('corte', 'passing')} ${meta.exam.passingScore}`}</span></div></div>
      {exam && <div className={'score-card ' + (r.passed ? 'pass' : 'fail')}><strong>{r.score}</strong><span>{t('de 1000 · estimativa (a Anthropic não publica a escala real)', 'out of 1000 · estimate (Anthropic does not publish the real scale)')}</span></div>}
      <section className="card"><h2>{t('Desempenho por domínio', 'Performance by domain')}</h2><Bars rows={Object.entries(r.byDomain).sort().map(([id, group]) => ({ label: domainName(id), group }))} /></section>
      {meta.scenarios.length > 0 && <section className="card"><h2>{t('Desempenho por cenário', 'Performance by scenario')}</h2><Bars rows={Object.entries(r.byScenario).map(([id, group]) => ({ label: sName(meta.scenarios.find(s => s.id === id)!), group }))} /></section>}
      <WeakTopics byTopic={r.byTopic} open={openTopic} />
      <div className="question-actions"><button className="primary" onClick={() => { setShowResult(false); go(0); }}>{t('Revisar todas as questões', 'Review all questions')}</button><button onClick={home}>{t('Voltar ao início', 'Back')}</button></div>
    </>;
  }

  return <>
    <div className="question-top">
      <div><p className="eyebrow">{modeLabel(attempt.mode).toUpperCase()} · {domainName(q.domain).toUpperCase()}</p><h1>{t('Questão', 'Question')} {index + 1} <small>{t('de', 'of')} {attempt.questions.length}</small></h1><span>{answered} {t('respondidas', 'answered')} · {level(q.difficulty)}{q.high_yield && ' · high-yield'}</span></div>
      <div className="top-actions">{!attempt.finished && seconds !== null && <div className={'timer' + (seconds < 600 ? ' low' : '')} role="timer">{clock(seconds)}</div>}
        {attempt.finished ? <button className="save-button" onClick={() => setShowResult(true)}>{t('Ver resultado', 'See result')}</button> : <button className="save-button" onClick={() => finish()}>{exam ? t('Encerrar prova', 'Finish exam') : t('Encerrar sessão', 'Finish session')}</button>}</div>
    </div>
    <div className="question-layout"><div>
      <article className="question-panel">
        {scenario && <details className="scenario" key={q.scenario} open><summary>{t('Cenário', 'Scenario')}: {sName(scenario)}</summary><p>{t(scenario.context_pt, scenario.context)}</p></details>}
        <p className="question-prose">{rich(text.question)}</p>
        {q.choose > 1 && <p className="choose">{t(`Marque ${q.choose} respostas.`, `Select ${q.choose} answers.`)}</p>}
        <div className="alternative-list" role="group" aria-label={t('Alternativas', 'Options')}>{Object.entries(text.options).sort().map(([letter, option]) => {
          const state = q.solution ? (q.solution.correct.includes(letter) ? ' right' : selected.includes(letter) ? ' missed' : '') : selected.includes(letter) ? ' selected' : '';
          return <button className={'alternative' + state} key={letter} aria-pressed={selected.includes(letter)} onClick={() => pick(letter)} disabled={busy || locked}><span className="letter">{letter}</span><span>{rich(option)}</span></button>;
        })}</div>
        {!exam && !locked && q.choose > 1 && <div className="question-actions"><button className="primary" disabled={draft.length !== q.choose || busy} onClick={() => save(draft, q.marked)}>{t('Confirmar resposta', 'Confirm answer')}</button></div>}
        {q.solution && <Explanation key={q.id} q={q} brief={!exam && !!q.isCorrect} />}
        {!attempt.finished && exam && <div className="question-actions"><button onClick={() => save(q.selected, !q.marked)} disabled={busy}>{q.marked ? t('★ Marcada para revisão', '★ Marked for review') : t('☆ Marcar para revisão', '☆ Mark for review')}</button>{q.selected.length > 0 && <button onClick={() => save([], q.marked)} disabled={busy}>{t('Limpar resposta', 'Clear answer')}</button>}</div>}
      </article>
      <nav className="bottom-nav"><button onClick={() => go(visible[position - 1].i)} disabled={position <= 0}>{t('← Anterior', '← Previous')}</button><button className="primary" onClick={() => go(visible[position + 1].i)} disabled={position < 0 || position >= visible.length - 1}>{t('Próxima →', 'Next →')}</button></nav>
    </div>
    <aside className="navigator"><div className="navigator-head"><b>{t('Questões', 'Questions')}</b><small>{answered}/{attempt.questions.length}</small></div>
      {attempt.finished && <label className="check"><input type="checkbox" checked={onlyWrong} onChange={e => { setOnlyWrong(e.target.checked); const first = attempt.questions.findIndex(x => !x.isCorrect); if (e.target.checked && first >= 0) go(first); }} /> {t('Só as erradas', 'Wrong only')}</label>}
      <div className="question-grid">{visible.map(({ x, i }) => {
        const state = i === index ? 'active' : x.solution ? (x.isCorrect ? 'answered' : 'wrong') : x.marked ? 'marked' : x.selected.length === x.choose ? 'answered' : '';
        return <button className={state} key={x.id} aria-label={t('Questão ', 'Question ') + (i + 1)} onClick={() => go(i)}>{x.marked && '★'}{i + 1}</button>;
      })}</div>
      <div className="legend">{attempt.finished || !exam ? <span>{t('verde: certa · vermelho: errada', 'green: right · red: wrong')}</span> : <><span>● {t('Respondida', 'Answered')}</span><span>★ {t('Revisão', 'Review')}</span></>}</div>
    </aside></div>
    {notice && <div className="toast" role="status">{notice}</div>}
  </>;
}

function Practice({ meta, overview, start, resume, remove }: { meta: Meta; overview: Overview; start: (body: object) => void; resume: (id: number) => void; remove: (id: number) => void }) {
  const [filters, setFilters] = useState({ domain: '', scenario: '', difficulty: '', highYield: false });
  const [size, setSize] = useState(20);
  const [simScenario, setSimScenario] = useState('');
  const matches = meta.questions.filter(q => (!filters.domain || q.domain === Number(filters.domain)) && (!filters.scenario || q.scenario === filters.scenario) && (!filters.difficulty || q.difficulty === filters.difficulty) && (!filters.highYield || q.high_yield)).length;
  const totals = Object.values(overview.domains).reduce((a, g) => ({ correct: a.correct + g.correct, total: a.total + g.total }), { correct: 0, total: 0 });
  const exams = overview.history.filter(h => h.mode === 'exam' && h.finishedAt);
  // An exam in progress stays out of the history: it has no graded answers yet.
  const done = overview.history.filter(h => h.answered > 0 || (h.mode === 'exam' && h.finishedAt));
  const select = (key: 'domain' | 'scenario' | 'difficulty', label: string, options: [string, string][]) =>
    <label className="field">{label}<select value={filters[key]} onChange={e => setFilters({ ...filters, [key]: e.target.value })}><option value="">{t('Todos', 'All')}</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
  const rate = (h: Overview['history'][number]) => percent({ correct: h.correct, total: h.mode === 'exam' ? h.size : h.answered }) ?? 0;
  return <>
    <section className="dashboard-hero"><p className="eyebrow">{t('SIMULADOS E PROVAS', 'PRACTICE AND EXAMS')}</p><h1>{t('Continue sua preparação', 'Keep preparing')}</h1><p>{meta.questions.length} {t('questões originais · material não oficial', 'original questions · unofficial material')}</p></section>
    <section className="metrics" aria-label={t('Resumo do desempenho', 'Performance summary')}>{[[t('Respostas', 'Answers'), totals.total], [t('Acertos', 'Correct'), totals.correct], [t('Aproveitamento', 'Accuracy'), percent(totals) === null ? '—' : percent(totals) + '%'], [t('Para revisar', 'To review'), overview.wrong], [t('Provas feitas', 'Exams taken'), exams.length], [t('Melhor nota', 'Best score'), exams.length ? Math.max(...exams.map(e => e.score!)) : '—']].map(([label, value]) => <div className="metric" key={label}><span>{label}</span><strong>{value}</strong></div>)}</section>
    {overview.open.length > 0 && <section><h2>{t('Em andamento', 'In progress')}</h2>{overview.open.slice(0, 4).map(a => <article className="day-card" key={a.id}><div className="day-icon">▶</div><div className="day-copy"><p>{modeLabel(a.mode)} #{a.id}</p><h3>{a.answered} {t('de', 'of')} {a.size} {t('respondidas', 'answered')}</h3></div><button onClick={() => remove(a.id)} aria-label={t('Descartar sessão ', 'Discard session ') + a.id}>{t('Descartar', 'Discard')}</button><button onClick={() => resume(a.id)}>{t('Continuar →', 'Resume →')}</button></article>)}</section>}
    <section><h2>{t('Modos', 'Modes')}</h2>
      <article className="day-card"><div className="day-icon">1</div><div className="day-copy"><p>{t('Modo Prova', 'Exam mode')}</p><h3>{meta.exam.questions} {meta.scenarios.length > 0 ? t('questões · 4 cenários', 'questions · 4 scenarios') : t('questões', 'questions')} · {meta.exam.minutes} min</h3><span>{t('Sem feedback até o fim. Corte', 'No feedback until the end. Passing score')} {meta.exam.passingScore}.</span></div><button className="primary" onClick={() => start({ mode: 'exam' })}>{t('Iniciar →', 'Start →')}</button></article>
      <article className="day-card"><div className="day-icon">2</div><div className="day-copy"><p>{t('Modo Simulado', 'Practice test')}</p><h3>{t('Feedback imediato', 'Immediate feedback')}</h3><label className="inline">{t('Questões', 'Questions')} <select value={size} onChange={e => setSize(Number(e.target.value))}>{[10, 20, 40, meta.exam.questions].map(n => <option key={n}>{n}</option>)}</select></label> {meta.scenarios.length > 0 && <label className="inline">{t('Cenário', 'Scenario')} <select value={simScenario} onChange={e => setSimScenario(e.target.value)}><option value="">{t('Todos (por peso dos domínios)', 'All (by domain weight)')}</option>{meta.scenarios.map(s => <option key={s.id} value={s.id}>{sName(s)}</option>)}</select></label>}<span>{t('Questões que você ainda não respondeu vêm primeiro.', 'Questions you have not answered yet come first.')}</span></div><button onClick={() => start({ mode: 'simulado', size, scenario: simScenario || undefined })}>{t('Iniciar →', 'Start →')}</button></article>
      <article className="day-card"><div className="day-icon">3</div><div className="day-copy"><p>{t('Revisão de erros', 'Mistake review')}</p><h3>{overview.wrong} {t('questões para rever', 'questions to review')}</h3><span>{t('Saem da lista quando você acerta.', 'They leave the list once you get them right.')}</span></div><button disabled={!overview.wrong} onClick={() => start({ mode: 'review' })}>{t('Revisar →', 'Review →')}</button></article>
    </section>
    <section className="card"><h2>{t('Modo Estudo', 'Study mode')}</h2><div className="filters">
      {select('domain', t('Domínio', 'Domain'), meta.domains.map(d => [String(d.id), `${d.id}. ${dName(d)}`]))}
      {meta.scenarios.length > 0 && select('scenario', t('Cenário', 'Scenario'), meta.scenarios.map(s => [s.id, sName(s)]))}
      {select('difficulty', t('Dificuldade', 'Difficulty'), ['easy', 'medium', 'hard'].map(d => [d, level(d)] as [string, string]))}
    </div><label className="check"><input type="checkbox" checked={filters.highYield} onChange={e => setFilters({ ...filters, highYield: e.target.checked })} /> {t('Só high-yield', 'High-yield only')}</label>
      <div className="question-actions"><button className="primary" disabled={!matches} onClick={() => start({ mode: 'study', filters })}>{t(`Estudar ${matches} questões →`, `Study ${matches} questions →`)}</button></div></section>
    <section className="card"><h2>{t('Acerto por domínio', 'Accuracy by domain')}</h2><Bars rows={meta.domains.map(d => ({ label: `${dName(d)} (${d.weight}%)`, group: overview.domains[d.id] }))} /></section>
    <section className="card"><h2>{t('Evolução entre tentativas', 'Progress across attempts')}</h2>{!done.length ? <p>{t('Nenhuma tentativa ainda.', 'No attempts yet.')}</p> : <div className="table-wrap"><table><thead><tr><th>#</th><th>{t('Data', 'Date')}</th><th>{t('Modo', 'Mode')}</th><th>{t('Respondidas', 'Answered')}</th><th>{t('Acerto', 'Accuracy')}</th>{meta.domains.map(d => <th key={d.id} title={dName(d)}>D{d.id}</th>)}<th>{t('Nota', 'Score')}</th></tr></thead>
      <tbody>{[...done].reverse().slice(0, 30).map(h => <tr key={h.id}><td>{h.id}</td><td>{new Date(h.startedAt).toLocaleDateString(t('pt-BR', 'en-US'))}</td><td>{modeLabel(h.mode)}</td><td>{h.answered}/{h.size}</td><td>{rate(h)}%</td>{meta.domains.map(d => <td key={d.id}>{percent(h.byDomain[d.id]) === null ? '—' : percent(h.byDomain[d.id]) + '%'}</td>)}<td>{h.score !== null ? `${h.score} ${h.passed ? '✓' : '✕'}` : '—'}</td></tr>)}</tbody></table></div>}</section>
  </>;
}

function Landing({ name, meta, go }: { name: string; meta: Meta; go: (page: Page) => void }) {
  return <>
    <p className="eyebrow">{meta.code} · {t('BEM-VINDO', 'WELCOME')}, {name.toUpperCase()}</p><h1>{t('O que você quer fazer agora?', 'What would you like to do?')}</h1>
    <div className="landing">
      <button onClick={() => go({ name: 'content' })}>
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true"><path d="M24 12C20 9 13 8 6 9v28c7-1 14 0 18 3 4-3 11-4 18-3V9c-7-1-14 0-18 3zM24 12v28M11 17h8M11 24h8M29 17h8M29 24h8" /></svg>
        <strong>{t('Conteúdos', 'Study guide')}</strong><span>{t(`Os ${meta.domains.length} domínios explicados com diagramas, exemplos, tabelas e pegadinhas. Laboratório, glossário, flashcards e cheat sheets.`, `The ${meta.domains.length} domains explained with diagrams, examples, tables and traps. Lab, glossary, flashcards and cheat sheets.`)}</span><em>{t('Estudar a teoria →', 'Study the theory →')}</em>
      </button>
      <button onClick={() => go({ name: 'practice' })}>
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true"><circle cx="24" cy="27" r="16" /><path d="M24 17v10l7 5M19 5h10M24 5v6" /></svg>
        <strong>{t('Simulados e Provas', 'Practice and exams')}</strong><span>{meta.questions.length} {t('questões: modo Prova cronometrado, Simulado, Estudo com filtros, revisão de erros e seu histórico.', 'questions: timed Exam mode, Practice test, filtered Study, mistake review and your history.')}</span><em>{t('Praticar →', 'Practice →')}</em>
      </button>
      <button onClick={() => go({ name: 'feedback' })}>
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true"><path d="M7 41h34M12 41V27M24 41V9M36 41V19" /></svg>
        <strong>{t('Meu feedback', 'My feedback')}</strong><span>{t('Em quais áreas você precisa melhorar, por quê, e o que estudar primeiro, com base nas suas respostas.', 'Which areas you need to improve, why, and what to study first, based on your answers.')}</span><em>{t('Ver feedback →', 'See feedback →')}</em>
      </button>
    </div>
  </>;
}

function Material({ kind, meta, data }: { kind: 'flashcards' | 'cheatsheet'; meta: Meta; data: Study }) {
  const [domain, setDomain] = useState(1);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const cards = data[lang].flashcards.filter(c => c.domain === domain);
  const card = cards[i];
  const move = (n: number) => { setI(n); setFlipped(false); };
  return <>
    <p className="eyebrow">{kind === 'flashcards' ? 'FLASHCARDS' : 'CHEAT SHEET'}</p>
    <div className="domain-tabs">{meta.domains.map(d => <button key={d.id} className={d.id === domain ? 'primary' : ''} onClick={() => { setDomain(d.id); move(0); }}>D{d.id}</button>)}</div>
    <h1>{dName(meta.domains.find(d => d.id === domain)!)}</h1>
    {kind === 'flashcards' ? card && <>
      <button className={'flashcard' + (flipped ? ' flipped' : '')} onClick={() => setFlipped(!flipped)}><small>{i + 1} / {cards.length} · {flipped ? t('resposta', 'answer') : t('pergunta', 'question')} ({t('toque para virar', 'tap to flip')})</small><span>{rich(flipped ? card.back : card.front)}</span></button>
      <nav className="bottom-nav"><button disabled={i === 0} onClick={() => move(i - 1)}>{t('← Anterior', '← Previous')}</button><button className="primary" disabled={i === cards.length - 1} onClick={() => move(i + 1)}>{t('Próximo →', 'Next →')}</button></nav>
    </> : data[lang].cheatsheets.find(c => c.domain === domain)?.sections.map(s => <section className="card sheet" key={s.title}><h2>{s.title}</h2><ul>{s.points.map(p => <li key={p}>{rich(p)}</li>)}</ul></section>)}
  </>;
}

function App() {
  const [user, setUser] = useState<User | null>(remembered);
  const [switching, setSwitching] = useState(false);
  const [certification, setCertification] = useState(cert);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [study, setStudy] = useState<Study | null>(null);
  const [page, setPage] = useState<Page>({ name: 'home' });
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [language, setLanguage] = useState(lang);
  const choose = (next: Lang) => { setLang(next); setLanguage(next); };
  const fail = (error: Error) => setNotice(error.message);
  const refresh = () => request('overview').then(setOverview).catch(fail);
  // Everything below depends on the certification, so a late answer for the previous one is dropped.
  useEffect(() => {
    setMeta(null); setStudy(null); setOverview(null);
    if (!user || !certification) return;
    let active = true;
    const load = <T,>(path: string, set: (value: T) => void) => request(path).then(value => { if (active) set(value); }).catch(error => { if (active) fail(error); });
    load('meta', setMeta); load('study', setStudy); load('overview', setOverview);
    return () => { active = false; };
  }, [user, certification]);
  const go = (next: Page) => { setPage(next); setNotice(''); window.scrollTo(0, 0); };
  const open = async (action: () => Promise<Attempt>) => {
    if (busy) return;
    setBusy(true);
    try { go({ name: 'attempt', attempt: await action() }); } catch (error: any) { fail(error); } finally { setBusy(false); }
  };
  const home = () => go({ name: 'home' });
  const pickCert = (next: Cert | null) => { setCert(next); setCertification(next); home(); };
  const signOut = () => { forget(); setUser(null); pickCert(null); setSwitching(false); setOverview(null); home(); };
  // Whoever is signed in stays so until another name is picked.
  const switchUser = () => { home(); setSwitching(true); };
  const signedIn = user && !switching;
  // The API answers 401 when the remembered user no longer exists.
  useEffect(() => { window.addEventListener('ccarf-signout', signOut); return () => window.removeEventListener('ccarf-signout', signOut); }, []);
  const practice = () => { go({ name: 'practice' }); refresh(); };
  return <div className="app-shell">
    <header className="site-header"><div className="brand"><img className="brand-mark" src="/icon.svg" alt="" width="34" height="34" /><span>Claude Cert Study<small>{t('Projeto independente, não oficial', 'Independent, unofficial project')}</small></span></div>
      <div className="header-end">{signedIn && certification && page.name !== 'home' && <nav className="header-nav"><button className="text-button" onClick={home}>{t('Início', 'Home')}</button><button className="text-button" onClick={() => go({ name: 'content' })}>{t('Conteúdos', 'Study guide')}</button><button className="text-button" onClick={practice}>{t('Simulados e Provas', 'Practice and exams')}</button><button className="text-button" onClick={() => go({ name: 'feedback' })}>{t('Meu feedback', 'My feedback')}</button></nav>}
        {signedIn && certification && <div className="who"><span>{certification.toUpperCase()}</span><button className="text-button" onClick={() => pickCert(null)}>{t('Trocar certificação', 'Switch certification')}</button></div>}
        {signedIn && <div className="who"><span>{user.name}</span><button className="text-button" onClick={switchUser}>{t('Trocar usuário', 'Switch user')}</button></div>}
        <div className="lang-switch" role="group" aria-label={t('Idioma', 'Language')}>{(['pt', 'en'] as const).map(l => <button key={l} className={language === l ? 'on' : ''} aria-pressed={language === l} title={l === 'pt' ? 'Português' : 'English'} onClick={() => choose(l)}>{l.toUpperCase()}</button>)}</div></div></header>
    <main>
      {!signedIn ? <Login enter={next => { pickCert(null); setSwitching(false); setUser(next); }} back={user ? () => setSwitching(false) : undefined} />
        : !certification ? <Certifications name={user.name} choose={pickCert} />
        : !meta || !overview ? <p>{t('Carregando…', 'Loading…')}</p>
        : page.name === 'attempt' ? <AttemptView key={page.attempt.id} initial={page.attempt} meta={meta} home={practice} openTopic={topic => go({ name: 'content', topic })} />
        : page.name === 'home' ? <Landing name={user.name} meta={meta} go={next => next.name === 'practice' ? practice() : go(next)} />
        : page.name === 'content' ? <Content start={page.topic} openMaterial={kind => go({ name: kind })} practice={practice} />
        : page.name === 'feedback' ? <Feedback domains={meta.domains} passing={meta.exam.passingScore} openTopic={topic => go({ name: 'content', topic })} practice={practice} review={() => open(() => request('attempts', { mode: 'review' }))} plan={() => open(() => request('attempts', { mode: 'plan' }))} />
        : page.name === 'practice' ? <Practice meta={meta} overview={overview} start={body => open(() => request('attempts', body))} resume={id => open(() => request('attempts/' + id))}
            remove={id => { if (window.confirm(t('Descartar esta sessão e suas respostas?', 'Discard this session and its answers?'))) request('attempts/' + id, undefined, 'DELETE').then(refresh).catch(fail); }} />
        : study && <Material key={page.name} kind={page.name} meta={meta} data={study} />}
      {notice && <div className="toast" role="alert">{notice}</div>}
    </main>
  </div>;
}
createRoot(document.getElementById('root')!).render(<App />);
