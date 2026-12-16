import type { DomainContent } from './types';

const content: DomainContent = {
  domain: 3,
  intro: 'Como configurar o Claude Code para um time: memória, comandos, skills, regras por caminho, modo de planejamento e CI/CD.',
  mantra: 'O que é do time vai no repositório; o que é seu vai na sua home.',
  topics: [
    { id: '3.1', title: 'Hierarquia do CLAUDE.md', priority: 'high', summary: 'Há níveis de memória com alcances diferentes.', blocks: [
      { layers: [['Usuário: `~/.claude/CLAUDE.md`', 'Só você. Não vai para o git.'], ['Projeto: `CLAUDE.md` ou `.claude/CLAUDE.md`', 'Time inteiro, versionado.'], ['Diretório: `pasta/CLAUDE.md`', 'Carregado quando o Claude lê ou edita arquivos ali.']], title: 'Do mais amplo ao mais específico' },
      { code: 'proj/\n├── CLAUDE.md              # carrega no início\n├── .claude/\n│   └── rules/\n│       ├── testing.md\n│       └── api-conventions.md\n└── packages/billing/\n    └── CLAUDE.md          # carrega sob demanda', title: 'Estrutura de um projeto' },
      { code: '# CLAUDE.md\nVeja @README.md para a visão geral.\n@docs/padroes-de-teste.md\n@docs/seguranca.md', title: 'Importar com @' },
      { list: ['`@import` **organiza**, mas não economiza contexto: o conteúdo é carregado.', 'Arquivo grande: divida em `.claude/rules/`.', '`/memory` mostra quais arquivos foram carregados: use para diagnosticar.'] },
      { table: [['A necessidade é…', 'Mecanismo', 'Carrega quando'], ['Valer em qualquer tarefa do projeto', '`CLAUDE.md`', 'Sempre, no início'], ['Valer para um tipo de arquivo em várias pastas', '`.claude/rules/` com `paths`', 'Ao trabalhar com arquivos que combinam'], ['Valer em uma pasta, com dono local', '`CLAUDE.md` da pasta', 'Ao ler arquivos dela'], ['Seguir um passo a passo de vez em quando', 'Skill', 'Quando é relevante ou chamada'], ['Executar algo sempre que um evento ocorre', 'Hook', 'No evento, por código'], ['Impedir uma ação', 'Permissão `deny` ou hook `PreToolUse`', 'Antes da ação']] },
      { key: '**Sempre, onde, quando, obrigatório.** Sempre → `CLAUDE.md`. Onde → rules. Quando → skill. Obrigatório → hook ou permissão.' },
      { trap: '`CLAUDE.md`, rules e skills são **contexto**: orientam, mas o modelo pode falhar. Se o enunciado diz "garantir", "impedir" ou "nunca pode", a resposta é hook ou permissão. E dividir o arquivo com `@import` organiza, mas não economiza contexto.' },
    ] },
    { id: '3.2', title: 'Comandos e skills', priority: 'high', summary: 'Fluxos reutilizáveis, chamados quando preciso.', blocks: [
      { table: [['Local', 'Alcance'], ['`.claude/commands/` e `.claude/skills/`', 'Projeto (compartilhado via git)'], ['`~/.claude/commands/` e `~/.claude/skills/`', 'Pessoal']] },
      { code: '---\ndescription: Mapeia um módulo desconhecido e devolve um resumo\ncontext: fork\nallowed-tools: Read, Grep, Glob\nargument-hint: [caminho-do-modulo]\n---\nExplore $ARGUMENTS e devolva: responsabilidades,\ndependências e pontos de risco.', title: '.claude/skills/mapear-modulo/SKILL.md' },
      { table: [['Frontmatter', 'Efeito'], ['`context: fork`', 'Roda em subagente isolado; a saída verbosa não polui a conversa'], ['`argument-hint`', 'Dica dos parâmetros esperados'], ['`allowed-tools`', 'Ver nota abaixo']] },
      { note: 'Divergência importante: o guia do exame descreve `allowed-tools` como **restrição** de ferramentas. A documentação atual diz que ele apenas **pré-aprova**; para remover use `disallowed-tools`. Comandos também foram incorporados às skills.' },
      { versus: { bad: ['Procedimento raro dentro do `CLAUDE.md`', 'Variante pessoal com o mesmo nome da skill do time'], good: ['`CLAUDE.md`: padrões sempre válidos', 'Skill: fluxo de tarefa sob demanda'] } },
    ] },
    { id: '3.3', title: 'Regras por caminho', priority: 'medium', summary: 'Regras que só entram no contexto quando arquivos que combinam são tocados.', blocks: [
      { code: '---\npaths:\n  - "**/*.test.tsx"\n  - "**/*.test.ts"\n---\n- Use Testing Library.\n- Um comportamento por teste.\n- Use as fixtures de test/fixtures.', title: '.claude/rules/testing.md' },
      { table: [['Situação', 'Escolha'], ['Convenção para um tipo de arquivo espalhado', 'Regra com `paths` (glob)'], ['Convenção de uma pasta só', '`CLAUDE.md` da pasta também resolve'], ['Vale sempre', 'Regra sem `paths` ou `CLAUDE.md`']] },
      { trap: 'A ativação é por **arquivo tocado**, não pelo assunto da pergunta.' },
      { key: 'Menos contexto irrelevante, menos tokens, regras certas na hora certa.' },
    ] },
    { id: '3.4', title: 'Plan mode ou execução direta', priority: 'high', summary: 'Planeje quando há incerteza de projeto; execute quando a mudança é clara.', blocks: [
      { tree: [['Muitos arquivos, decisões de arquitetura ou várias abordagens', 'Plan mode'], ['Mudança pequena e bem definida (bug com stack trace claro)', 'Execução direta'], ['Descoberta muito verbosa', 'Subagente Explore'], ['Plano aprovado', 'Executar a implementação']], title: 'Como decidir' },
      { p: 'No plan mode o Claude explora e propõe **sem alterar arquivos**. Ative com `Shift+Tab`, `/plan` ou `claude --permission-mode plan`.' },
      { trap: '"Comece direto e planeje se complicar" está errado quando o enunciado **já informa** a complexidade (ex.: biblioteca usada em 45 arquivos).' },
    ] },
    { id: '3.5', title: 'Refinamento iterativo', priority: 'low', summary: 'Dê sinais concretos em vez de reescrever a mesma descrição.', blocks: [
      { table: [['Técnica', 'Quando'], ['2–3 exemplos de entrada → saída', 'Texto em prosa é interpretado de formas diferentes'], ['Testes primeiro', 'Há comportamento verificável; devolva as falhas'], ['Padrão entrevista', 'Domínio novo: peça ao Claude que pergunte antes de implementar'], ['Uma mensagem com tudo', 'Problemas que **interagem**'], ['Um de cada vez', 'Problemas **independentes**']] },
      { code: 'Converta as datas assim:\n  "3 jan 2026"  -> "2026-01-03"\n  "03/01/26"    -> "2026-01-03"\n  ""            -> null', title: 'Exemplo concreto vale mais que descrição' },
    ] },
    { id: '3.6', title: 'Claude Code em CI/CD', priority: 'high', summary: 'Rodar sem interação, com saída que máquina entende e revisor independente.', blocks: [
      { code: 'claude -p "Revise o diff em busca de falhas de segurança" \\\n  --output-format json \\\n  --json-schema "$(cat schema.json)" \\\n  --allowedTools "Bash(git diff *)" "Read"', title: 'Passo de pipeline' },
      { flow: ['Pull request', '`claude -p` em sessão limpa', 'JSON validado (`structured_output`)', 'Comentários inline no PR'], title: 'Revisão automatizada' },
      { list: ['Sem `-p` o job **trava** esperando digitação.', 'Quem gerou o código revisa mal o próprio código: use **instância independente**.', 'Em novos commits, envie os achados anteriores e peça só o novo ou não resolvido.', 'Para testes: forneça os existentes e documente padrões e fixtures no `CLAUDE.md`.'] },
      { trap: 'Alternativas inventadas aparecem como distratores, por exemplo `CLAUDE_HEADLESS=true` ou `--batch`.' },
    ] },
  ],
};
export default content;
