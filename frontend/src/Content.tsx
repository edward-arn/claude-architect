import React, { createContext, useContext, useEffect, useState } from 'react';
import { request } from './api';
import { guide } from './content';
import { lang, t } from './i18n';
import type { Block, Topic } from './content/types';
import { videos, type Video } from './content/videos';
import Quiz from './Quiz';
import Lab from './Lab';
import './content.css';

const rich = (text: string) => text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) =>
  part.startsWith('`') && part.endsWith('`') ? <code key={i}>{part.slice(1, -1)}</code>
    : part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{rich(part.slice(2, -2))}</strong> : part);

const callout = () => ({ key: t('🔑 Conceito-chave', '🔑 Key concept'), trap: t('⚠️ Pegadinha', '⚠️ Trap'), tip: t('💡 Dica', '💡 Tip'), note: t('📌 Atenção', '📌 Note') });
const priority = () => ({ high: t('Prioridade alta', 'High priority'), medium: t('Prioridade média', 'Medium priority'), low: t('Prioridade baixa', 'Low priority') });
const WEIGHTS = [27, 18, 20, 20, 15];
const COLORS = ['#c6613f', '#7a6a9b', '#4d7a8c', '#6b8043', '#b08a2e'];
const names = () => lang === 'pt' ? ['Arquitetura agêntica', 'Ferramentas e MCP', 'Claude Code', 'Prompt e saída estruturada', 'Contexto e confiabilidade']
  : ['Agentic architecture', 'Tools and MCP', 'Claude Code', 'Prompting and structured output', 'Context and reliability'];

/** Opens another page of the guide; used by 'see also' links. */
const OpenPage = createContext<(page: string) => void>(() => {});

const CODE_KEY = 'ccarf-code-lang';
const storedCode = () => { try { return localStorage.getItem(CODE_KEY) || ''; } catch { return ''; } };

/** Language tabs. The last choice is kept, so every block opens in the language the student prefers. */
function Tabs({ labels, children }: { labels: string[]; children: (index: number) => React.ReactNode }) {
  const [chosen, setChosen] = useState(storedCode);
  const index = Math.max(0, labels.indexOf(chosen));
  const pick = (label: string) => { setChosen(label); try { localStorage.setItem(CODE_KEY, label); } catch { /* private mode */ } };
  if (labels.length < 2) return <>{children(0)}</>;
  return <>
    <div className="code-tabs" role="tablist">{labels.map((label, i) => <button key={label} role="tab" aria-selected={i === index} className={i === index ? 'on' : ''} onClick={() => pick(label)}>{label}</button>)}</div>
    <div role="tabpanel">{children(index)}</div>
  </>;
}

const Pre = ({ code }: { code: string }) => <pre><code>{code}</code></pre>;

function Scenario({ s }: { s: Extract<Block, { scenario: unknown }>['scenario'] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const letters = 'ABCDEF';
  const done = picked !== null;
  return <section className="scenario">
    <b className="scenario-label">🎯 {t('Questão comentada', 'Worked question')}</b>
    <p>{rich(s.setup)}</p>
    <p className="scenario-question">{rich(s.question)}</p>
    <ol className="scenario-options">{s.options.map((o, i) => {
      const state = !done ? '' : i === s.answer ? ' right' : i === picked ? ' wrong' : ' other';
      return <li key={i} className={state}>
        <button disabled={done} aria-pressed={picked === i} onClick={() => setPicked(i)}><span>{letters[i]}</span><div>{rich(o.text)}</div></button>
        {done && <p className="why"><b>{i === s.answer ? t('✓ Correta. ', '✓ Correct. ') : t('✕ Errada. ', '✕ Wrong. ')}</b>{rich(o.why)}</p>}
      </li>;
    })}</ol>
    {done && <p className="scenario-result" role="status">{picked === s.answer ? t('Você acertou.', 'You got it right.') : t(`Resposta: ${letters[s.answer]}. Leia por que as outras falham.`, `Answer: ${letters[s.answer]}. Read why the others fail.`)} <button className="text-button" onClick={() => setPicked(null)}>{t('Tentar de novo', 'Try again')}</button></p>}
    {!done && <p className="scenario-hint">{t('Escolha uma alternativa para ver a explicação de todas.', 'Pick an option to see the explanation for all of them.')}</p>}
  </section>;
}

function See({ ids }: { ids: string[] }) {
  const open = useContext(OpenPage);
  const { domains } = guide[lang];
  const title = (id: string) => domains.flatMap(d => d.topics).find(x => x.id === id)?.title ?? id;
  return <p className="see"><b>{t('Ligado a', 'Related')}:</b> {ids.map(id => <button key={id} className="badge link" onClick={() => open(id)}>{id} · {title(id)}</button>)}</p>;
}

function View({ block }: { block: Block }) {
  if ('p' in block) return <p>{rich(block.p)}</p>;
  if ('h' in block) return <h4>{block.h}</h4>;
  if ('list' in block) return <ul>{block.list.map(item => <li key={item}>{rich(item)}</li>)}</ul>;
  for (const kind of ['key', 'trap', 'tip', 'note'] as const) {
    if (kind in block) return <aside className={'callout ' + kind}><b>{callout()[kind]}</b><p>{rich((block as Record<string, string>)[kind])}</p></aside>;
  }
  if ('code' in block) return <figure className="code"><figcaption>{block.title}</figcaption><pre><code>{block.code}</code></pre></figure>;
  if ('table' in block) return <div className="table-wrap study-table"><table><thead><tr>{block.table[0].map(c => <th key={c}>{rich(c)}</th>)}</tr></thead><tbody>{block.table.slice(1).map((row, i) => <tr key={i}>{row.map((c, j) => <td key={j}>{rich(c)}</td>)}</tr>)}</tbody></table></div>;
  if ('flow' in block) return <figure className="diagram"><figcaption>{block.title}</figcaption><ol className="flow">{block.flow.map((step, i) => <li key={i}><span>{i + 1}</span><div>{rich(step)}</div></li>)}</ol>{block.loop && <p className="loop">↻ {rich(block.loop)}</p>}</figure>;
  if ('hub' in block) return <figure className="diagram"><figcaption>{block.title}</figcaption><div className="hub-center">{rich(block.hub.center)}</div><div className="hub-lines" aria-hidden="true">↕</div><div className="hub-spokes">{block.hub.spokes.map(([name, role]) => <div key={name}><b>{rich(name)}</b><small>{rich(role)}</small></div>)}</div></figure>;
  if ('layers' in block) return <figure className="diagram"><figcaption>{block.title}</figcaption><div className="layers">{block.layers.map(([name, detail]) => <div key={name}><b>{rich(name)}</b><span>{rich(detail)}</span></div>)}</div></figure>;
  if ('tree' in block) return <figure className="diagram"><figcaption>{block.title}</figcaption><div className="tree">{block.tree.map(([when, then]) => <div key={when}><span>{rich(when)}</span><i aria-hidden="true">→</i><b>{rich(then)}</b></div>)}</div></figure>;
  if ('versus' in block) return <div className="versus"><div className="bad"><b>✕ {t('Evite', 'Avoid')}</b><ul>{block.versus.bad.map(i => <li key={i}>{rich(i)}</li>)}</ul></div><div className="good"><b>✓ {t('Prefira', 'Prefer')}</b><ul>{block.versus.good.map(i => <li key={i}>{rich(i)}</li>)}</ul></div></div>;
  if ('example' in block) return <aside className="callout example"><b>🎯 {t('Como cai na prova', 'How it shows up on the exam')}</b><p><em>{t('Situação', 'Situation')}:</em> {rich(block.example.situation)}</p><p><em>{t('Resposta', 'Answer')}:</em> {rich(block.example.answer)}</p><p><em>{t('Por quê', 'Why')}:</em> {rich(block.example.why)}</p></aside>;
  if ('tabs' in block) return <figure className="code"><figcaption>{block.title}</figcaption><Tabs labels={block.tabs.map(x => x.label)}>{i => <Pre code={block.tabs[i].code} />}</Tabs></figure>;
  if ('diff' in block) return <figure className="code diff"><figcaption>{block.title}</figcaption><Tabs labels={block.diff.variants.map(x => x.label)}>{i => <>
    <p className="diff-label bad">✕ {t('Antes', 'Before')}</p><Pre code={block.diff.variants[i].bad} />
    <p className="diff-label good">✓ {t('Depois', 'After')}</p><Pre code={block.diff.variants[i].good} />
  </>}</Tabs>{block.diff.note && <p className="diff-note">{rich(block.diff.note)}</p>}</figure>;
  if ('trace' in block) return <figure className="diagram trace"><figcaption>{block.title}</figcaption><ol>{block.trace.map((step, i) => <li key={i}><span>{i + 1}</span><div><b>{step.who}</b><pre><code>{step.body}</code></pre>{step.note && <p>{rich(step.note)}</p>}</div></li>)}</ol></figure>;
  if ('scenario' in block) return <Scenario s={block.scenario} />;
  if ('check' in block) return <details className="check"><summary>🤔 {rich(block.check.q)}</summary><p>{rich(block.check.a)}</p></details>;
  if ('see' in block) return <See ids={block.see} />;
  return null;
}
const Blocks = ({ blocks }: { blocks: Block[] }) => <>{blocks.map((b, i) => <View key={i} block={b} />)}</>;

function WeightChart() {
  let offset = 25;
  const NAMES = names();
  return <section className="card chart"><h2>{t('Peso de cada domínio', 'Weight of each domain')}</h2><div className="chart-body">
    <svg viewBox="0 0 42 42" role="img" aria-label={WEIGHTS.map((w, i) => `${NAMES[i]} ${w}%`).join(', ')}>
      {WEIGHTS.map((w, i) => { const segment = <circle key={i} cx="21" cy="21" r="15.915" fill="none" stroke={COLORS[i]} strokeWidth="7" strokeDasharray={`${w - 0.6} ${100 - w + 0.6}`} strokeDashoffset={offset} />; offset -= w; return segment; })}
      <text x="21" y="22" textAnchor="middle" fontSize="5">{t('60 itens', '60 items')}</text>
    </svg>
    <ul>{WEIGHTS.map((w, i) => <li key={i}><i style={{ background: COLORS[i] }} />D{i + 1} · {NAMES[i]} <b>{w}%</b> <small>≈ {Math.round(w * 0.6)} {t('questões', 'questions')}</small></li>)}</ul>
  </div></section>;
}

/** The player is only requested from YouTube after the click. */
function VideoCard({ video }: { video: Video }) {
  const [open, setOpen] = useState(false);
  const captions = lang === 'pt' ? '&hl=pt-BR&cc_load_policy=1&cc_lang_pref=pt' : '';
  return <div className="video">
    <button aria-expanded={open} onClick={() => setOpen(!open)}><i aria-hidden="true">{open ? '✕' : '▶'}</i><span>{video.title}<small>{video.channel} · {video.min} min · {t('áudio em inglês', 'in English')}</small></span></button>
    {video.note && <p>{t(...video.note)}</p>}
    {open && <iframe src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0${captions}`} title={video.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
  </div>;
}

function TopicCard({ topic, concept, practice, done, toggle }: { topic: Topic; concept: [string, string, string]; practice: Block[]; done: boolean; toggle: () => void }) {
  return <article className={'card topic' + (done ? ' done' : '')}>
    <header><span className="topic-id">{topic.id}</span><div><h2>{topic.title}</h2><span className={'badge ' + topic.priority}>{priority()[topic.priority]}</span></div></header>
    <p className="summary">{rich(topic.summary)}</p>
    <section className="concept"><h3>{t('Entenda o conceito', 'Understand the concept')}</h3>
      {[t('O que é e por quê', 'What it is and why'), t('Quando usar (e quando não)', 'When to use it (and when not)'), t('No dia a dia', 'In everyday life')].map((title, i) => <p key={title}><b>{title}</b>{rich(concept[i])}</p>)}
    </section>
    <Blocks blocks={topic.blocks} />
    {videos[topic.id] && <section className="videos"><h3>{t('Depois de ler, assista', 'After reading, watch')}</h3>
      <p>{t('Vídeos complementares, não são material oficial da prova. Precisam de internet.', 'Complementary videos, not official exam material. They need internet access.')}</p>
      {videos[topic.id].map(video => <VideoCard key={video.id} video={video} />)}
    </section>}
    {practice.length > 0 && <section className="practice"><h3>{t('Pratique como na prova', 'Practice like the exam')}</h3>
      <p>{t('Situações inéditas no estilo da prova. Pense antes de escolher: as alternativas erradas costumam funcionar, mas não são as mais confiáveis.', 'New exam-style situations. Think before you pick: the wrong options usually work, but they are not the most reliable.')}</p>
      <Blocks blocks={practice} />
    </section>}
    <Quiz topic={topic.id} />
    <button className={'mark' + (done ? ' primary' : '')} aria-pressed={done} onClick={toggle}>{done ? t('✓ Estudado', '✓ Studied') : t('Marcar como estudado', 'Mark as studied')}</button>
  </article>;
}

/** A page is 'overview', 'scenarios', 'lab', 'glossary', 'tips' or a topic id such as '1.3'. */
type Page = string;

export default function Content({ start, openMaterial, practice }: { start?: string; openMaterial: (kind: 'flashcards' | 'cheatsheet') => void; practice: () => void }) {
  const [page, setPage] = useState<Page>(start || 'overview');
  const [menu, setMenu] = useState(false);
  const [studied, setStudied] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState('');
  const [query, setQuery] = useState('');
  const { domains, concepts, practice: worked, overview, scenarios, glossary, tips } = guide[lang];
  const NAMES = names();
  const topics = domains.flatMap(d => d.topics);
  const load = () => { request('studied').then((list: string[]) => { setStudied(list); setLoaded(true); setFailed(''); })
    .catch((error: Error) => setFailed(t('Não foi possível carregar seu progresso: ', 'Could not load your progress: ') + error.message)); };
  useEffect(load, []);
  // Shown at once; undone if the server did not record it.
  async function toggle(id: string) {
    const mark = !studied.includes(id);
    const apply = (on: boolean) => setStudied(old => on ? [...old.filter(x => x !== id), id] : old.filter(x => x !== id));
    apply(mark); setFailed('');
    try { await request('studied', { topic: id, studied: mark }); }
    catch (error: any) { apply(!mark); setFailed(t('Não foi possível salvar: ', 'Could not save: ') + error.message); }
  }
  const open = (next: Page) => { setPage(next); setMenu(false); window.scrollTo(0, 0); };
  const setPageKeepingMenu = (next: Page) => { setPage(next); window.scrollTo(0, 0); };
  const domain = domains.find(d => d.topics.some(topic => topic.id === page));
  const topic = domain?.topics.find(x => x.id === page);
  const labels: Record<string, string> = { overview: t('Visão geral', 'Overview'), scenarios: t('Cenários', 'Scenarios'), lab: t('Laboratório', 'Lab'), glossary: t('Glossário', 'Glossary'), tips: t('Dicas de quem fez', 'Exam-taker tips') };
  const label = (key: Page) => labels[key] ?? `${key} ${topics.find(x => x.id === key)?.title}`;
  const order: Page[] = ['overview', ...topics.map(x => x.id), 'scenarios', 'lab', 'glossary', 'tips'];
  const at = order.indexOf(page);
  const item = (key: Page) => <button className={'side-item' + (page === key ? ' on' : '')} aria-current={page === key ? 'page' : undefined} onClick={() => open(key)}>{labels[key]}</button>;
  return <>
    <p className="eyebrow">{t('CONTEÚDOS', 'STUDY GUIDE')}</p>
    <h1>{t('Guia de estudo CCAR-F', 'CCAR-F study guide')}</h1>
    <div className="study-progress"><div className="mini-track"><div style={{ width: studied.length / topics.length * 100 + '%' }} /></div><span>{loaded ? t(`${studied.length} de ${topics.length} temas estudados`, `${studied.length} of ${topics.length} topics studied`) : t('Carregando seu progresso…', 'Loading your progress…')}</span></div>
    {failed && <p className="warning" role="alert">{failed} {!loaded && <button className="text-button" onClick={load}>{t('Tentar de novo', 'Try again')}</button>}</p>}

    <OpenPage.Provider value={open}>
    <div className="guide">
      <button className="side-toggle" aria-expanded={menu} aria-controls="guide-menu" onClick={() => setMenu(!menu)}><span>{menu ? '✕' : '☰'} {t('Menu', 'Menu')}</span><small>{label(page)}</small></button>
      <nav id="guide-menu" className={'side' + (menu ? ' open' : '')} aria-label={t('Seções do conteúdo', 'Guide sections')}>
        {item('overview')}
        {domains.map((d, i) => { const active = d === domain; const done = d.topics.filter(x => studied.includes(x.id)).length;
          return <div className="side-domain" key={d.domain} style={{ '--domain': COLORS[i] } as React.CSSProperties}>
            <button className={'side-head' + (active ? ' active' : '')} aria-expanded={active} onClick={() => active || setPageKeepingMenu(d.topics[0].id)}>
              <i aria-hidden="true">{active ? '▾' : '▸'}</i><span>D{d.domain} · {NAMES[i]}<small>{WEIGHTS[i]}% · {done}/{d.topics.length} {t('estudados', 'studied')}</small></span>
            </button>
            {active && <ul>{d.topics.map(x => <li key={x.id}><button className={page === x.id ? 'on' : ''} aria-current={page === x.id ? 'page' : undefined} onClick={() => open(x.id)}><b>{x.id}</b><span>{x.title}</span>{studied.includes(x.id) && <em aria-label={t('estudado', 'studied')}>✓</em>}</button></li>)}</ul>}
          </div>; })}
        {item('scenarios')}
        {item('lab')}
        {item('glossary')}
        {item('tips')}
        <div className="side-extra"><button onClick={() => openMaterial('flashcards')}>Flashcards</button><button onClick={() => openMaterial('cheatsheet')}>Cheat sheets</button><button onClick={practice}>{t('Simulados e Provas →', 'Practice and exams →')}</button></div>
      </nav>

      <div className="guide-body">
        {page === 'overview' && <><WeightChart />{overview.map(s => <section className="card topic" key={s.title}><h2>{s.title}</h2><Blocks blocks={s.blocks} /></section>)}</>}

        {domain && topic && <>
          <p className="crumb">{t('Domínio', 'Domain')} {domain.domain} · {NAMES[domain.domain - 1]} · {WEIGHTS[domain.domain - 1]}%</p>
          {topic === domain.topics[0] && <section className="domain-hero" style={{ borderColor: COLORS[domain.domain - 1] }}><p>{domain.intro}</p><p className="mantra">“{domain.mantra}”</p></section>}
          <TopicCard key={topic.id} topic={topic} concept={concepts[topic.id]} practice={worked[topic.id] ?? []} done={studied.includes(topic.id)} toggle={() => { if (loaded) toggle(topic.id); }} />
        </>}

        {page === 'scenarios' && <div className="scenario-grid">{scenarios.map((s, i) => <section className="card topic" key={s.name}><p className="eyebrow">{t('CENÁRIO', 'SCENARIO')} {i + 1}</p><h2>{s.name}</h2><p>{s.story}</p><p><b>{t('Ferramentas', 'Tools')}:</b> {rich(s.tools)}</p><p>{s.domains.map(d => <button className="badge link" key={d} onClick={() => open(domains[d - 1].topics[0].id)}>D{d} · {NAMES[d - 1]}</button>)}</p><b>{t('Foque em', 'Focus on')}:</b><ul>{s.focus.map(f => <li key={f}>{f}</li>)}</ul></section>)}</div>}

        {page === 'lab' && <Lab render={blocks => <Blocks blocks={blocks} />} />}

        {page === 'glossary' && <section className="card topic"><label className="field">{t('Buscar termo', 'Search term')}<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label><dl className="glossary">{glossary.filter(([term, text]) => (term + ' ' + text).toLowerCase().includes(query.toLowerCase())).map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{rich(text)}</dd></div>)}</dl></section>}

        {page === 'tips' && <>
          <aside className="callout note"><p>{rich(tips.note)}</p></aside>
          {tips.items.map((tip, i) => <section className="card topic" key={tip.title}><h2>{i + 1}. {tip.title}</h2><p>{rich(tip.text)}</p><p>{tip.sources.map(name => <span className="badge source" key={name}>{name}</span>)}</p></section>)}
          <section className="card topic"><h2>{t('Fontes', 'Sources')}</h2><ul>{tips.links.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>)}</ul></section>
        </>}

        <nav className="pager" aria-label={t('Anterior e próximo', 'Previous and next')}>
          {at > 0 && <button onClick={() => open(order[at - 1])}><small>{t('← Anterior', '← Previous')}</small>{label(order[at - 1])}</button>}
          {at < order.length - 1 && <button className="next" onClick={() => open(order[at + 1])}><small>{t('Próximo →', 'Next →')}</small>{label(order[at + 1])}</button>}
        </nav>
      </div>
    </div>
    </OpenPage.Provider>
  </>;
}
