import React, { useRef, useState } from 'react';
import type { Block, Guide } from './content/types';
import { t } from './i18n';

type Position = { tab: number; steps: number[] };
const read = (storage: string): Position => {
  try { const saved = JSON.parse(localStorage.getItem(storage) || 'null'); if (saved && Array.isArray(saved.steps)) return saved; } catch { /* ignore */ }
  return { tab: 0, steps: [] };
};

/** Each "h" block starts a wizard step; what comes before the first one is the opening step. */
function toSteps(blocks: Block[], opening: string) {
  const steps = [{ title: opening, blocks: [] as Block[] }];
  for (const block of blocks) {
    if ('h' in block) steps.push({ title: block.h.replace(/^((Passo|Step) [0-9]+ · |[0-9]+[.] )/, ''), blocks: [] });
    else steps[steps.length - 1].blocks.push(block);
  }
  return steps.filter(step => step.blocks.length);
}

export default function Lab({ lab, render }: { lab: Guide['lab']; render: (blocks: Block[]) => React.ReactNode }) {
  const { sections, names, storage } = lab;
  const intro = sections[0], trouble = sections[sections.length - 1], tabs = sections.slice(1, -1);
  const [position, setPosition] = useState(() => read(storage));
  const top = useRef<HTMLDivElement>(null);

  const tab = Math.min(position.tab, tabs.length - 1);
  const steps = toSteps(tabs[tab].blocks, tab === 0 ? t('Antes de começar', 'Before you start') : t('Situação', 'Situation'));
  const step = Math.min(position.steps[tab] || 0, steps.length - 1);

  function go(nextTab: number, nextStep = position.steps[nextTab] || 0) {
    const next = { tab: nextTab, steps: tabs.map((_, i) => i === nextTab ? nextStep : position.steps[i] || 0) };
    setPosition(next);
    try { localStorage.setItem(storage, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView();
  }

  return <>
    <section className="card topic"><h2>{intro.title}</h2>{render(intro.blocks)}</section>
    <div className="lab-tabs" role="tablist" ref={top}>{names.map((name, i) =>
      <button key={name} role="tab" aria-selected={i === tab} className={i === tab ? 'on' : ''} onClick={() => go(i)}>{name}</button>)}</div>
    <section className="card topic" role="tabpanel">
      <h2>{tabs[tab].title}</h2>
      <ol className="lab-steps">{steps.map((s, i) =>
        <li key={s.title}><button className={i === step ? 'on' : i < step ? 'past' : ''} aria-current={i === step ? 'step' : undefined} aria-label={s.title} title={s.title} onClick={() => go(tab, i)}>{i + 1}</button></li>)}</ol>
      <p className="lab-count">{t('Passo', 'Step')} {step + 1} {t('de', 'of')} {steps.length}</p>
      <h3>{steps[step].title}</h3>
      {render(steps[step].blocks)}
      <div className="lab-nav">
        <button disabled={step === 0} onClick={() => go(tab, step - 1)}>{t('← Passo anterior', '← Previous step')}</button>
        {step < steps.length - 1 ? <button className="primary" onClick={() => go(tab, step + 1)}>{t('Próximo passo →', 'Next step →')}</button>
          : tab < tabs.length - 1 && <button className="primary" onClick={() => go(tab + 1, 0)}>{names[tab + 1]} →</button>}
      </div>
    </section>
    <details className="card lab-trouble"><summary>{trouble.title}</summary>{render(trouble.blocks)}</details>
  </>;
}
