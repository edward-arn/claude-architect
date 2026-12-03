import React, { useState } from 'react';
import { guide } from './content';
import { lang, t } from './i18n';
import type { Block, Topic } from './content/types';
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

const STORAGE = 'ccarf-studied';
const readStudied = (): string[] => { try { return JSON.parse(localStorage.getItem(STORAGE) || '[]'); } catch { return []; } };

function TopicCard({ topic, done, toggle }: { topic: Topic; done: boolean; toggle: () => void }) {
  return <article className={'card topic' + (done ? ' done' : '')} id={'t' + topic.id}>
    <header><span className="topic-id">{topic.id}</span><div><h2>{topic.title}</h2><span className={'badge ' + topic.priority}>{priority()[topic.priority]}</span></div></header>
    <p className="summary">{rich(topic.summary)}</p>
    <Blocks blocks={topic.blocks} />
    <button className={'mark' + (done ? ' primary' : '')} aria-pressed={done} onClick={toggle}>{done ? t('✓ Estudado', '✓ Studied') : t('Marcar como estudado', 'Mark as studied')}</button>
  </article>;
}

type Tab = 'overview' | 'scenarios' | 'glossary' | number;

export default function Content({ openMaterial, practice }: { openMaterial: (kind: 'flashcards' | 'cheatsheet') => void; practice: () => void }) {
  const [tab, setTab] = useState<Tab>('overview');
  const [studied, setStudied] = useState(readStudied);
  const [query, setQuery] = useState('');
  const { domains, overview, scenarios, glossary } = guide[lang];
  const NAMES = names();
  const total = domains.reduce((n, d) => n + d.topics.length, 0);
  const toggle = (id: string) => setStudied(old => {
    const next = old.includes(id) ? old.filter(x => x !== id) : [...old, id];
    try { localStorage.setItem(STORAGE, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
    return next;
  });
  const open = (next: Tab) => { setTab(next); window.scrollTo(0, 0); };
  const domain = typeof tab === 'number' ? domains[tab - 1] : null;
  const tabs: [Tab, string][] = [['overview', t('Visão geral', 'Overview')], ...domains.map((d, i): [Tab, string] => [d.domain, `D${d.domain} · ${NAMES[i]}`]), ['scenarios', t('Cenários', 'Scenarios')], ['glossary', t('Glossário', 'Glossary')]];
  return <>
    <p className="eyebrow">{t('CONTEÚDOS', 'STUDY GUIDE')}</p>
    <h1>{t('Guia de estudo CCAR-F', 'CCAR-F study guide')}</h1>
    <div className="study-progress"><div className="mini-track"><div style={{ width: studied.length / total * 100 + '%' }} /></div><span>{t(`${studied.length} de ${total} temas estudados (neste aparelho)`, `${studied.length} of ${total} topics studied (on this device)`)}</span></div>
    <div className="question-actions"><button onClick={() => openMaterial('flashcards')}>Flashcards</button><button onClick={() => openMaterial('cheatsheet')}>Cheat sheets</button><button onClick={practice}>{t('Ir para Simulados e Provas →', 'Go to practice and exams →')}</button></div>
    <nav className="tabs" aria-label={t('Seções do conteúdo', 'Guide sections')}>{tabs.map(([key, label]) => <button key={String(key)} className={tab === key ? 'on' : ''} aria-current={tab === key} onClick={() => open(key)}>{label}</button>)}</nav>

    {tab === 'overview' && <><WeightChart />{overview.map(s => <section className="card topic" key={s.title}><h2>{s.title}</h2><Blocks blocks={s.blocks} /></section>)}</>}

    {domain && <>
      <section className="domain-hero" style={{ borderColor: COLORS[domain.domain - 1] }}><h2>{t('Domínio', 'Domain')} {domain.domain}: {NAMES[domain.domain - 1]} · {WEIGHTS[domain.domain - 1]}%</h2><p>{domain.intro}</p><p className="mantra">“{domain.mantra}”</p></section>
      <div className="topic-index">{domain.topics.map(topic => <button key={topic.id} onClick={() => document.getElementById('t' + topic.id)?.scrollIntoView({ behavior: 'smooth' })}>{studied.includes(topic.id) ? '✓ ' : ''}{topic.id} {topic.title}</button>)}</div>
      {domain.topics.map(topic => <TopicCard key={topic.id} topic={topic} done={studied.includes(topic.id)} toggle={() => toggle(topic.id)} />)}
      <nav className="bottom-nav"><button disabled={domain.domain === 1} onClick={() => open(domain.domain - 1)}>{t('← Domínio anterior', '← Previous domain')}</button><button className="primary" onClick={() => open(domain.domain === 5 ? 'scenarios' : domain.domain + 1)}>{domain.domain === 5 ? t('Cenários →', 'Scenarios →') : t('Próximo domínio →', 'Next domain →')}</button></nav>
    </>}

    {tab === 'scenarios' && <div className="scenario-grid">{scenarios.map((s, i) => <section className="card topic" key={s.name}><p className="eyebrow">{t('CENÁRIO', 'SCENARIO')} {i + 1}</p><h2>{s.name}</h2><p>{s.story}</p><p><b>{t('Ferramentas', 'Tools')}:</b> {rich(s.tools)}</p><p>{s.domains.map(d => <button className="badge link" key={d} onClick={() => open(d)}>D{d} · {NAMES[d - 1]}</button>)}</p><b>{t('Foque em', 'Focus on')}:</b><ul>{s.focus.map(f => <li key={f}>{f}</li>)}</ul></section>)}</div>}

    {tab === 'glossary' && <section className="card topic"><label className="field">{t('Buscar termo', 'Search term')}<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label><dl className="glossary">{glossary.filter(([term, text]) => (term + ' ' + text).toLowerCase().includes(query.toLowerCase())).map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{rich(text)}</dd></div>)}</dl></section>}
  </>;
}
