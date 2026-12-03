import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import Content from './Content';

type Group = { correct: number; total: number };
type Solution = { correct: string[]; explanation_correct: string; explanation_wrong: Record<string, string>; key_concept: string; memory_tip: string; common_trap: string; references: string[] };
type Question = { id: string; domain: number; scenario: string; difficulty: string; high_yield: boolean; status: string; question: string; options: Record<string, string>; choose: number; selected: string[]; marked: boolean; isCorrect: boolean | null; solution: Solution | null };
type Result = { correct: number; total: number; score: number; passed: boolean; byDomain: Record<string, Group>; byScenario: Record<string, Group> };
type Mode = 'exam' | 'simulado' | 'study' | 'review';
type Attempt = { id: number; mode: Mode; finished: boolean; result: Result | null; remainingSeconds: number | null; questions: Question[] };
type Meta = { domains: { id: number; name: string; weight: number }[]; scenarios: { id: string; name: string; context: string }[]; exam: { questions: number; minutes: number; passingScore: number }; questions: { id: string; domain: number; scenario: string; difficulty: string; high_yield: boolean }[] };
type Overview = { domains: Record<string, Group>; wrong: number; open: { id: number; mode: Mode; size: number; answered: number }[]; history: { id: number; mode: Mode; startedAt: string; finishedAt: string | null; size: number; answered: number; correct: number; byDomain: Record<string, Group>; score: number | null; passed: boolean | null }[] };
type Study = { flashcards: { domain: number; front: string; back: string }[]; cheatsheets: { domain: number; sections: { title: string; points: string[] }[] }[] };
type Page = { name: 'home' } | { name: 'practice' } | { name: 'content' } | { name: 'attempt'; attempt: Attempt } | { name: 'flashcards' } | { name: 'cheatsheet' };

const MODE_LABEL: Record<Mode, string> = { exam: 'Prova', simulado: 'Simulado', study: 'Estudo', review: 'Revisão de erros' };

const request = async (path: string, payload?: unknown, method = 'GET') => {
  const response = await fetch('/api/' + path, payload === undefined ? { method } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!response.ok) throw Error((await response.json().catch(() => null))?.message || response.statusText);
  return response.json();
};
const percent = (g?: Group) => g && g.total ? Math.round(g.correct / g.total * 100) : null;
const clock = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');
/** Renders `code` spans written with backticks; the bank uses no other markup. */
const rich = (text: string) => text.split(/(`[^`]+`)/g).map((part, i) => part.startsWith('`') && part.endsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : part);

function Bars({ rows }: { rows: { label: string; group?: Group }[] }) {
  return <>{rows.map(r => <div className="bar-row" key={r.label}><span>{r.label}</span><div className="mini-track"><div style={{ width: (percent(r.group) || 0) + '%' }} /></div><b>{percent(r.group) === null ? '—' : `${percent(r.group)}% (${r.group!.correct}/${r.group!.total})`}</b></div>)}</>;
}

function Explanation({ q, brief }: { q: Question; brief: boolean }) {
  const s = q.solution!;
  const [full, setFull] = useState(!brief);
  return <aside className={'correction ' + (q.isCorrect ? 'correct' : 'wrong')} role="status">
    <h3>{q.isCorrect ? '✓ Você acertou!' : q.selected.length ? '✕ Você errou!' : '✕ Não respondida'}</h3>
    <p>Sua resposta: <b>{q.selected.join(', ') || '—'}</b> · Correta: <b>{s.correct.join(', ')}</b></p>
    {q.status === 'needs_review' && <p className="warning">needs_review: as fontes divergem ou o ponto não foi confirmado integralmente. Confira as referências.</p>}
    <section lang="en"><h4>Why the correct answer is right</h4><p>{rich(s.explanation_correct)}</p></section>
    {full ? <section lang="en">
      <h4>Why the other options are wrong</h4>{Object.entries(s.explanation_wrong).sort().map(([letter, text]) => <p key={letter} className={q.selected.includes(letter) ? 'chosen-wrong' : ''}><b>{letter}.</b> {rich(text)}</p>)}
      <h4>Key concept</h4><p>{rich(s.key_concept)}</p>
      <h4>Common trap</h4><p>{rich(s.common_trap)}</p>
    </section> : <button className="text-button" onClick={() => setFull(true)}>Ver explicação completa</button>}
    <section lang="en"><h4>Memory tip</h4><p>{rich(s.memory_tip)}</p></section>
    <p className="sources">Referências: {s.references.map((url, i) => <a href={url} key={url} title={url} target="_blank" rel="noreferrer">[{i + 1}]</a>)}</p>
  </aside>;
}

function AttemptView({ initial, meta, home }: { initial: Attempt; meta: Meta; home: () => void }) {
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
  const scenario = meta.scenarios.find(s => s.id === q.scenario)!;
  const answered = attempt.questions.filter(x => x.selected.length === x.choose).length;
  const domainName = (id: string | number) => meta.domains.find(d => d.id === Number(id))?.name || String(id);

  const finish = useCallback(async (auto = false) => {
    if (!auto && !window.confirm(`Encerrar agora? ${answered} de ${attempt.questions.length} respondidas.`)) return;
    try { setAttempt(await request(`attempts/${attempt.id}/finish`, {})); setShowResult(true); setIndex(0); window.scrollTo(0, 0); }
    catch (error: any) { setNotice('Falha ao encerrar: ' + error.message); if (auto) setTimeout(() => finishRef.current(true), 5000); }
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
      setNotice('Falha ao salvar: ' + error.message);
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
    else { setNotice(`Marque no máximo ${q.choose}. Desmarque uma para trocar.`); return; }
    // Practice modes grade immediately, so multiple-response items wait for "Confirmar".
    if (!exam && q.choose > 1) setDraft(next); else save(next, q.marked);
  }
  function go(i: number) { setIndex(i); setDraft([]); setNotice(''); window.scrollTo(0, 0); }

  const visible = attempt.questions.map((x, i) => ({ x, i })).filter(({ x }) => !onlyWrong || !x.isCorrect);
  const position = visible.findIndex(v => v.i === index);

  if (showResult && attempt.result) {
    const r = attempt.result;
    return <>
      <div className="question-top"><div><p className="eyebrow">{MODE_LABEL[attempt.mode].toUpperCase()} · RESULTADO</p><h1>{exam ? (r.passed ? 'Aprovado' : 'Reprovado') : 'Sessão encerrada'}</h1><span>{r.correct} de {r.total} corretas{exam && ` · corte ${meta.exam.passingScore}`}</span></div></div>
      {exam && <div className={'score-card ' + (r.passed ? 'pass' : 'fail')}><strong>{r.score}</strong><span>de 1000 · estimativa linear (a Anthropic não publica a escala real)</span></div>}
      <section className="card"><h2>Desempenho por domínio</h2><Bars rows={Object.entries(r.byDomain).sort().map(([id, group]) => ({ label: domainName(id), group }))} /></section>
      <section className="card"><h2>Desempenho por cenário</h2><Bars rows={Object.entries(r.byScenario).map(([id, group]) => ({ label: meta.scenarios.find(s => s.id === id)?.name || id, group }))} /></section>
      <div className="question-actions"><button className="primary" onClick={() => { setShowResult(false); go(0); }}>Revisar todas as questões</button><button onClick={home}>Voltar ao início</button></div>
    </>;
  }

  return <>
    <div className="question-top">
      <div><p className="eyebrow">{MODE_LABEL[attempt.mode].toUpperCase()} · {domainName(q.domain).toUpperCase()}</p><h1>Questão {index + 1} <small>de {attempt.questions.length}</small></h1><span>{answered} respondidas · {q.difficulty}{q.high_yield && ' · high-yield'}</span></div>
      <div className="top-actions">{!attempt.finished && seconds !== null && <div className={'timer' + (seconds < 600 ? ' low' : '')} role="timer">{clock(seconds)}</div>}
        {attempt.finished ? <button className="save-button" onClick={() => setShowResult(true)}>Ver resultado</button> : <button className="save-button" onClick={() => finish()}>{exam ? 'Encerrar prova' : 'Encerrar sessão'}</button>}</div>
    </div>
    <div className="question-layout"><div>
      <article className="question-panel">
        <details className="scenario" key={q.scenario} open><summary>Scenario: {scenario.name}</summary><p lang="en">{scenario.context}</p></details>
        <p className="question-prose" lang="en">{rich(q.question)}</p>
        {q.choose > 1 && <p className="choose">Select {q.choose} answers.</p>}
        <div className="alternative-list" role="group" aria-label="Alternativas" lang="en">{Object.entries(q.options).sort().map(([letter, text]) => {
          const state = q.solution ? (q.solution.correct.includes(letter) ? ' right' : selected.includes(letter) ? ' missed' : '') : selected.includes(letter) ? ' selected' : '';
          return <button className={'alternative' + state} key={letter} aria-pressed={selected.includes(letter)} onClick={() => pick(letter)} disabled={busy || locked}><span className="letter">{letter}</span><span>{rich(text)}</span></button>;
        })}</div>
        {!exam && !locked && q.choose > 1 && <div className="question-actions"><button className="primary" disabled={draft.length !== q.choose || busy} onClick={() => save(draft, q.marked)}>Confirmar resposta</button></div>}
        {q.solution && <Explanation key={q.id} q={q} brief={!exam && !!q.isCorrect} />}
        {!attempt.finished && exam && <div className="question-actions"><button onClick={() => save(q.selected, !q.marked)} disabled={busy}>{q.marked ? '★ Marcada para revisão' : '☆ Marcar para revisão'}</button>{q.selected.length > 0 && <button onClick={() => save([], q.marked)} disabled={busy}>Limpar resposta</button>}</div>}
      </article>
      <nav className="bottom-nav"><button onClick={() => go(visible[position - 1].i)} disabled={position <= 0}>← Anterior</button><button className="primary" onClick={() => go(visible[position + 1].i)} disabled={position < 0 || position >= visible.length - 1}>Próxima →</button></nav>
    </div>
    <aside className="navigator"><div className="navigator-head"><b>Questões</b><small>{answered}/{attempt.questions.length}</small></div>
      {attempt.finished && <label className="check"><input type="checkbox" checked={onlyWrong} onChange={e => { setOnlyWrong(e.target.checked); const first = attempt.questions.findIndex(x => !x.isCorrect); if (e.target.checked && first >= 0) go(first); }} /> Só as erradas</label>}
      <div className="question-grid">{visible.map(({ x, i }) => {
        const state = i === index ? 'active' : x.solution ? (x.isCorrect ? 'answered' : 'wrong') : x.marked ? 'marked' : x.selected.length === x.choose ? 'answered' : '';
        return <button className={state} key={x.id} aria-label={'Questão ' + (i + 1)} onClick={() => go(i)}>{x.marked && '★'}{i + 1}</button>;
      })}</div>
      <div className="legend">{attempt.finished || !exam ? <span>verde: certa · vermelho: errada</span> : <><span>● Respondida</span><span>★ Revisão</span></>}</div>
    </aside></div>
    {notice && <div className="toast" role="status">{notice}</div>}
  </>;
}

function Practice({ meta, overview, start, resume, remove }: { meta: Meta; overview: Overview; start: (body: object) => void; resume: (id: number) => void; remove: (id: number) => void }) {
  const [filters, setFilters] = useState({ domain: '', scenario: '', difficulty: '', highYield: false });
  const [size, setSize] = useState(20);
  const matches = meta.questions.filter(q => (!filters.domain || q.domain === Number(filters.domain)) && (!filters.scenario || q.scenario === filters.scenario) && (!filters.difficulty || q.difficulty === filters.difficulty) && (!filters.highYield || q.high_yield)).length;
  const totals = Object.values(overview.domains).reduce((a, g) => ({ correct: a.correct + g.correct, total: a.total + g.total }), { correct: 0, total: 0 });
  const exams = overview.history.filter(h => h.mode === 'exam' && h.finishedAt);
  // An exam in progress stays out of the history: it has no graded answers yet.
  const done = overview.history.filter(h => h.answered > 0 || (h.mode === 'exam' && h.finishedAt));
  const select = (key: 'domain' | 'scenario' | 'difficulty', label: string, options: [string, string][]) =>
    <label className="field">{label}<select value={filters[key]} onChange={e => setFilters({ ...filters, [key]: e.target.value })}><option value="">Todos</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
  const rate = (h: Overview['history'][number]) => percent({ correct: h.correct, total: h.mode === 'exam' ? h.size : h.answered }) ?? 0;
  return <>
    <section className="dashboard-hero"><p className="eyebrow">SIMULADOS E PROVAS</p><h1>Continue sua preparação</h1><p>{meta.questions.length} questões originais em inglês · material não oficial</p></section>
    <section className="metrics" aria-label="Resumo do desempenho">{[['Respostas', totals.total], ['Acertos', totals.correct], ['Aproveitamento', percent(totals) === null ? '—' : percent(totals) + '%'], ['Para revisar', overview.wrong], ['Provas feitas', exams.length], ['Melhor nota', exams.length ? Math.max(...exams.map(e => e.score!)) : '—']].map(([label, value]) => <div className="metric" key={label}><span>{label}</span><strong>{value}</strong></div>)}</section>
    {overview.open.length > 0 && <section><h2>Em andamento</h2>{overview.open.slice(0, 4).map(a => <article className="day-card" key={a.id}><div className="day-icon">▶</div><div className="day-copy"><p>{MODE_LABEL[a.mode]} #{a.id}</p><h3>{a.answered} de {a.size} respondidas</h3></div><button onClick={() => remove(a.id)} aria-label={'Descartar sessão ' + a.id}>Descartar</button><button onClick={() => resume(a.id)}>Continuar →</button></article>)}</section>}
    <section><h2>Modos</h2>
      <article className="day-card"><div className="day-icon">1</div><div className="day-copy"><p>Modo Prova</p><h3>{meta.exam.questions} questões · 4 cenários · {meta.exam.minutes} min</h3><span>Sem feedback até o fim. Corte {meta.exam.passingScore}.</span></div><button className="primary" onClick={() => start({ mode: 'exam' })}>Iniciar →</button></article>
      <article className="day-card"><div className="day-icon">2</div><div className="day-copy"><p>Modo Simulado</p><h3>Feedback imediato</h3><label className="inline">Questões <select value={size} onChange={e => setSize(Number(e.target.value))}>{[10, 20, 40, 60].map(n => <option key={n}>{n}</option>)}</select></label></div><button onClick={() => start({ mode: 'simulado', size })}>Iniciar →</button></article>
      <article className="day-card"><div className="day-icon">3</div><div className="day-copy"><p>Revisão de erros</p><h3>{overview.wrong} questões para rever</h3><span>Saem da lista quando você acerta.</span></div><button disabled={!overview.wrong} onClick={() => start({ mode: 'review' })}>Revisar →</button></article>
    </section>
    <section className="card"><h2>Modo Estudo</h2><div className="filters">
      {select('domain', 'Domínio', meta.domains.map(d => [String(d.id), `${d.id}. ${d.name}`]))}
      {select('scenario', 'Cenário', meta.scenarios.map(s => [s.id, s.name]))}
      {select('difficulty', 'Dificuldade', [['easy', 'easy'], ['medium', 'medium'], ['hard', 'hard']])}
    </div><label className="check"><input type="checkbox" checked={filters.highYield} onChange={e => setFilters({ ...filters, highYield: e.target.checked })} /> Só high-yield</label>
      <div className="question-actions"><button className="primary" disabled={!matches} onClick={() => start({ mode: 'study', filters })}>Estudar {matches} questões →</button></div></section>
    <section className="card"><h2>Acerto por domínio</h2><Bars rows={meta.domains.map(d => ({ label: `${d.name} (${d.weight}%)`, group: overview.domains[d.id] }))} /></section>
    <section className="card"><h2>Evolução entre tentativas</h2>{!done.length ? <p>Nenhuma tentativa ainda.</p> : <div className="table-wrap"><table><thead><tr><th>#</th><th>Data</th><th>Modo</th><th>Respondidas</th><th>Acerto</th>{meta.domains.map(d => <th key={d.id} title={d.name}>D{d.id}</th>)}<th>Nota</th></tr></thead>
      <tbody>{[...done].reverse().slice(0, 30).map(h => <tr key={h.id}><td>{h.id}</td><td>{new Date(h.startedAt).toLocaleDateString('pt-BR')}</td><td>{MODE_LABEL[h.mode]}</td><td>{h.answered}/{h.size}</td><td>{rate(h)}%</td>{meta.domains.map(d => <td key={d.id}>{percent(h.byDomain[d.id]) === null ? '—' : percent(h.byDomain[d.id]) + '%'}</td>)}<td>{h.score !== null ? `${h.score} ${h.passed ? '✓' : '✕'}` : '—'}</td></tr>)}</tbody></table></div>}</section>
  </>;
}

function Landing({ questions, go }: { questions: number; go: (page: Page) => void }) {
  return <>
    <p className="eyebrow">BEM-VINDO</p><h1>O que você quer fazer agora?</h1>
    <div className="landing">
      <button onClick={() => go({ name: 'content' })}>
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true"><path d="M24 12C20 9 13 8 6 9v28c7-1 14 0 18 3 4-3 11-4 18-3V9c-7-1-14 0-18 3zM24 12v28M11 17h8M11 24h8M29 17h8M29 24h8" /></svg>
        <strong>Conteúdos</strong><span>Os 5 domínios explicados com diagramas, exemplos, tabelas e pegadinhas. Cenários, glossário, flashcards e cheat sheets.</span><em>Estudar a teoria →</em>
      </button>
      <button onClick={() => go({ name: 'practice' })}>
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true"><circle cx="24" cy="27" r="16" /><path d="M24 17v10l7 5M19 5h10M24 5v6" /></svg>
        <strong>Simulados e Provas</strong><span>{questions} questões: modo Prova cronometrado, Simulado, Estudo com filtros, revisão de erros e seu histórico.</span><em>Praticar →</em>
      </button>
    </div>
  </>;
}

function Material({ kind, meta, data }: { kind: 'flashcards' | 'cheatsheet'; meta: Meta; data: Study }) {
  const [domain, setDomain] = useState(1);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const cards = data.flashcards.filter(c => c.domain === domain);
  const card = cards[i];
  const move = (n: number) => { setI(n); setFlipped(false); };
  return <>
    <p className="eyebrow">{kind === 'flashcards' ? 'FLASHCARDS' : 'CHEAT SHEET'}</p>
    <div className="domain-tabs">{meta.domains.map(d => <button key={d.id} className={d.id === domain ? 'primary' : ''} onClick={() => { setDomain(d.id); move(0); }}>D{d.id}</button>)}</div>
    <h1>{meta.domains.find(d => d.id === domain)!.name}</h1>
    {kind === 'flashcards' ? card && <>
      <button className={'flashcard' + (flipped ? ' flipped' : '')} onClick={() => setFlipped(!flipped)} lang="en"><small>{i + 1} / {cards.length} · {flipped ? 'answer' : 'question'} (toque para virar)</small><span>{rich(flipped ? card.back : card.front)}</span></button>
      <nav className="bottom-nav"><button disabled={i === 0} onClick={() => move(i - 1)}>← Anterior</button><button className="primary" disabled={i === cards.length - 1} onClick={() => move(i + 1)}>Próximo →</button></nav>
    </> : data.cheatsheets.find(c => c.domain === domain)?.sections.map(s => <section className="card sheet" key={s.title} lang="en"><h2>{s.title}</h2><ul>{s.points.map(p => <li key={p}>{rich(p)}</li>)}</ul></section>)}
  </>;
}

function App() {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [study, setStudy] = useState<Study | null>(null);
  const [page, setPage] = useState<Page>({ name: 'home' });
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const fail = (error: Error) => setNotice(error.message);
  const refresh = () => request('overview').then(setOverview).catch(fail);
  useEffect(() => { request('meta').then(setMeta).catch(fail); request('study').then(setStudy).catch(fail); refresh(); }, []);
  const go = (next: Page) => { setPage(next); setNotice(''); window.scrollTo(0, 0); };
  const open = async (action: () => Promise<Attempt>) => {
    if (busy) return;
    setBusy(true);
    try { go({ name: 'attempt', attempt: await action() }); } catch (error: any) { fail(error); } finally { setBusy(false); }
  };
  const home = () => go({ name: 'home' });
  const practice = () => { go({ name: 'practice' }); refresh(); };
  return <div className="app-shell">
    <header className="site-header"><div className="brand"><span className="brand-mark">C</span><span>CCAR-F Study<small>Projeto independente, não oficial</small></span></div>{page.name !== 'home' && <nav className="header-nav"><button className="text-button" onClick={home}>Início</button><button className="text-button" onClick={() => go({ name: 'content' })}>Conteúdos</button><button className="text-button" onClick={practice}>Simulados e Provas</button></nav>}</header>
    <main>
      {!meta || !overview ? <p>Carregando…</p>
        : page.name === 'attempt' ? <AttemptView key={page.attempt.id} initial={page.attempt} meta={meta} home={practice} />
        : page.name === 'home' ? <Landing questions={meta.questions.length} go={next => next.name === 'practice' ? practice() : go(next)} />
        : page.name === 'content' ? <Content openMaterial={kind => go({ name: kind })} practice={practice} />
        : page.name === 'practice' ? <Practice meta={meta} overview={overview} start={body => open(() => request('attempts', body))} resume={id => open(() => request('attempts/' + id))}
            remove={id => { if (window.confirm('Descartar esta sessão e suas respostas?')) request('attempts/' + id, undefined, 'DELETE').then(refresh).catch(fail); }} />
        : study && <Material key={page.name} kind={page.name} meta={meta} data={study} />}
      {notice && <div className="toast" role="alert">{notice}</div>}
    </main>
  </div>;
}
createRoot(document.getElementById('root')!).render(<App />);
