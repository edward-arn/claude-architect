// Regenerates docs/high-yield-topics.md from scripts/topics.mjs and the bank.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { TOPICS, WEIGHTS, HIGH, MEDIUM } from './topics.mjs';

const bankDir = new URL('../data/bank/', import.meta.url);
const bank = readdirSync(bankDir).flatMap(f => JSON.parse(readFileSync(new URL(f, bankDir), 'utf8')));
const meta = JSON.parse(readFileSync(new URL('../data/meta.json', import.meta.url), 'utf8'));
const NAMES = { U: 'Udacity', D: 'dev.to', E: 'Educative' };

let out = `# Tópicos high-yield

> **Isto é uma estimativa de prioridade de estudo, não a frequência real da prova.** A prova é confidencial e ninguém fora da Anthropic conhece a frequência dos temas.

## Como foi calculado

\`pontuação = peso do domínio × (1 + nº de relatos públicos que citam o tema + questão de exemplo no guia + exercício de preparo no guia)\`

- Todos os temas abaixo são task statements do exam guide (o "1" da fórmula).
- Relatos considerados: [Udacity](https://www.udacity.com/blog/the-claude-certified-architect-exam-explained-by-someone-who-passed-it/), [dev.to](https://dev.to/suraj_khaitan_f893c243958/i-passed-the-claude-certified-architect-foundations-cca-f-exam-my-journey-lessons-and-98j), [Educative](https://www.educative.io/blog/claude-certified-architect-certification-guide). A atribuição tema → relato é um julgamento meu a partir dos resumos.
- \`high\` ≥ ${HIGH}; \`medium\` ≥ ${MEDIUM}; abaixo disso, \`low\`. Questões \`high\` recebem \`high_yield: true\`.
`;
for (const domain of meta.domains) {
  out += `\n## Domínio ${domain.id}: ${domain.name} (${WEIGHTS[domain.id]}%)\n\n| Task | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |\n|---|---|---|---:|---|---:|---|\n`;
  for (const t of TOPICS.filter(t => t.domain === domain.id).sort((a, b) => b.score - a.score)) {
    const sources = ['Exam guide', t.sample && 'exemplo do guia', t.exercise && 'exercício do guia', ...[...t.reports].map(r => NAMES[r])].filter(Boolean).join(', ');
    out += `| ${t.id} | ${t.title} | ${t.priority} | ${t.score} | ${sources} | ${bank.filter(q => q.topic === t.id).length} | ${t.traps} |\n`;
  }
}
writeFileSync(new URL('../docs/high-yield-topics.md', import.meta.url), out);
console.log('docs/high-yield-topics.md written');
