import type { Lang } from '../../i18n';
import type { Concepts, Guide } from '../types';
import { localize } from './text.ts';
import d1 from './d1.ts';
import d2 from './d2.ts';
import d3 from './d3.ts';
import d4 from './d4.ts';
import d5 from './d5.ts';
import d6 from './d6.ts';
import { glossary, names, overview, tips } from './extra.ts';
import { lab, labNames } from './lab.ts';

const drafts = [d1, d2, d3, d4, d5, d6];

function build(lang: Lang): Guide {
  const domains = drafts.map(draft => localize(draft, lang));
  const topics = domains.flatMap(d => d.topics);
  const byTopic = <T,>(pick: (topic: typeof topics[number]) => T) => Object.fromEntries(topics.map(topic => [topic.id, pick(topic)]));
  return {
    code: 'CCAO-F', items: 70, weights: [15, 20, 15, 18, 15, 17], names: localize(names, lang),
    domains: domains.map(({ topics: list, ...domain }) => ({ ...domain, topics: list.map(({ id, title, priority, summary, blocks }) => ({ id, title, priority, summary, blocks })) })) as Guide['domains'],
    concepts: byTopic(topic => topic.concept) as Concepts,
    practice: byTopic(topic => topic.practice) as Guide['practice'],
    videos: byTopic(topic => topic.videos ?? []) as Guide['videos'],
    overview: localize(overview, lang) as Guide['overview'],
    scenarios: [],
    glossary: localize(glossary, lang) as Guide['glossary'],
    tips: localize(tips, lang) as Guide['tips'],
    lab: { sections: localize(lab, lang) as Guide['lab']['sections'], names: localize(labNames, lang), storage: 'ccaof-lab' },
  };
}

const associate: Record<Lang, Guide> = { pt: build('pt'), en: build('en') };
export default associate;
