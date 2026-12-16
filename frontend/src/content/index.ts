import d1 from './d1';
import d2 from './d2';
import d3 from './d3';
import d4 from './d4';
import d5 from './d5';
import e1 from './en/d1';
import e2 from './en/d2';
import e3 from './en/d3';
import e4 from './en/d4';
import e5 from './en/d5';
import conceptsPt from './concepts';
import conceptsEn from './en/concepts';
import { tips as tipsPt } from './tips';
import { tips as tipsEn } from './en/tips';
import * as extraPt from './extra';
import * as extraEn from './en/extra';
import practicePt from './practice';
import practiceEn from './en/practice';
import { videos as architectVideos } from './videos';
import { lab as architectLab } from './lab';
import associate from './associate';
import { cert, type Cert } from '../cert';
import type { Lang } from '../i18n';
import type { Guide } from './types';

const architect: Record<Lang, Guide> = {
  pt: { code: 'CCAR-F', items: 60, weights: [27, 18, 20, 20, 15], names: ['Arquitetura agêntica', 'Ferramentas e MCP', 'Claude Code', 'Prompt e saída estruturada', 'Contexto e confiabilidade'],
    videos: architectVideos, lab: { sections: architectLab('pt'), names: ['Passo 0 · Preparação', 'Agente 1 · Atendimento', 'Agente 2 · Revisor', 'Agente 3 · Extrator'], storage: 'ccarf-lab' },
    domains: [d1, d2, d3, d4, d5], concepts: conceptsPt, practice: practicePt, tips: tipsPt, ...extraPt },
  en: { code: 'CCAR-F', items: 60, weights: [27, 18, 20, 20, 15], names: ['Agentic architecture', 'Tools and MCP', 'Claude Code', 'Prompting and structured output', 'Context and reliability'],
    videos: architectVideos, lab: { sections: architectLab('en'), names: ['Step 0 · Setup', 'Agent 1 · Support', 'Agent 2 · Reviewer', 'Agent 3 · Extractor'], storage: 'ccarf-lab' },
    domains: [e1, e2, e3, e4, e5], concepts: conceptsEn, practice: practiceEn, tips: tipsEn, ...extraEn },
};

const guides: Record<Cert, Record<Lang, Guide>> = { 'ccar-f': architect, 'ccao-f': associate };

/** Guide of the certification being studied. */
export const current = (lang: Lang): Guide => guides[cert ?? 'ccar-f'][lang];
