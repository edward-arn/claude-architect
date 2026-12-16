// Regenerates docs/high-yield-topics.md from scripts/topics.mjs and the bank.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { TOPICS, WEIGHTS, HIGH, MEDIUM, ASSOCIATE, ASSOCIATE_WEIGHTS, ASSOCIATE_HIGH, ASSOCIATE_MEDIUM } from './topics.mjs';

const bankDir = new URL('../data/bank/', import.meta.url);
const bank = readdirSync(bankDir).filter(f => f.endsWith('.json')).flatMap(f => JSON.parse(readFileSync(new URL(f, bankDir), 'utf8')));
const { certifications } = JSON.parse(readFileSync(new URL('../data/meta.json', import.meta.url), 'utf8'));
const ARCHITECT_NAMES = { U: 'Udacity', D: 'dev.to', E: 'Educative' };
const ASSOCIATE_NAMES = { S: 'Serverworks', C: 'CertSafari', Z: 'zawato', U: 'Unicrew', A: 'AWS Builder', R: 'Qiita/Ryuki', N: 'NRI', F: 'note/forestwaterfall', H: 'note/chasoso', E: 'Zenn/ell', K: 'Qiita/kanoshin' };

/** One table per domain, highest score first. */
function tables(id, topics, weights, names) {
  let out = '';
  for (const domain of certifications.find(c => c.id === id).domains) {
    out += `\n### Domínio ${domain.id}: ${domain.name} (${weights[domain.id]}%)\n\n| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |\n|---|---|---|---:|---|---:|---|\n`;
    for (const t of topics.filter(t => t.domain === domain.id).sort((a, b) => b.score - a.score)) {
      const sources = ['Exam guide', t.sample && 'exemplo do guia', t.exercise && 'exercício do guia', ...[...t.reports].map(r => names[r])].filter(Boolean).join(', ');
      out += `| ${t.id} | ${t.title} | ${t.priority} | ${t.score} | ${sources} | ${bank.filter(q => q.topic === t.id).length} | ${t.traps} |\n`;
    }
  }
  return out;
}

const out = `# Tópicos high-yield

> **Isto é uma estimativa de prioridade de estudo, não a frequência real da prova.** As provas são confidenciais e ninguém fora da Anthropic conhece a frequência dos temas.

## Architect (CCAR-F)

\`pontuação = peso do domínio × (1 + nº de relatos públicos que citam o tema + questão de exemplo no guia + exercício de preparo no guia)\`

- Todos os temas abaixo são task statements do exam guide (o "1" da fórmula).
- Relatos considerados: [Udacity](https://www.udacity.com/blog/the-claude-certified-architect-exam-explained-by-someone-who-passed-it/), [dev.to](https://dev.to/suraj_khaitan_f893c243958/i-passed-the-claude-certified-architect-foundations-cca-f-exam-my-journey-lessons-and-98j), [Educative](https://www.educative.io/blog/claude-certified-architect-certification-guide). A atribuição tema → relato é um julgamento meu a partir dos resumos.
- \`high\` ≥ ${HIGH}; \`medium\` ≥ ${MEDIUM}; abaixo disso, \`low\`. Questões \`high\` recebem \`high_yield: true\`.
${tables('ccar-f', TOPICS, WEIGHTS, ARCHITECT_NAMES)}
## Associate (CCAO-F)

\`pontuação = peso do domínio × (1 + nº de relatos públicos que citam o tema + questão de exemplo no guia)\`

- Os 21 temas são as habilidades do exam guide v1.1, em vigor desde 7 de dezembro de 2026.
- Quase todos os relatos são da versão **anterior** da prova e são vagos por causa do acordo de confidencialidade. A atribuição tema → relato é um julgamento meu. Links em [fontes](sources.md).
- \`high\` ≥ ${ASSOCIATE_HIGH}; \`medium\` ≥ ${ASSOCIATE_MEDIUM}; abaixo disso, \`low\`.
${tables('ccao-f', ASSOCIATE, ASSOCIATE_WEIGHTS, ASSOCIATE_NAMES)}`;
writeFileSync(new URL('../docs/high-yield-topics.md', import.meta.url), out);
console.log('docs/high-yield-topics.md written');
