import type { Block } from './types';

export const overview: { title: string; blocks: Block[] }[] = [
  { title: 'A prova em uma página', blocks: [
    { table: [['Item', 'Detalhe'], ['Código', 'CCAR-F'], ['Questões', '60 (múltipla escolha e múltipla resposta)'], ['Tempo', '120 minutos (cerca de 2 min por questão)'], ['Cenários', '4 sorteados de 6'], ['Aprovação', '720 em uma escala de 100 a 1000'], ['Validade', '12 meses'], ['Taxa', 'US$ 125'], ['Entrega', 'Fiscalizada, via Pearson VUE']] },
    { note: 'Conferido com o exam guide v1.1 (novembro/2026): domínios, pesos, cenários e questões de exemplo são os mesmos da v1.0. Mudou a logística: inscrição pela Partner Academy, que leva à Pearson; remarcar ou cancelar até 1 hora antes (online) ou 48 horas antes (centro de testes); o nome no perfil só pode ser corrigido uma vez; óculos inteligentes são proibidos. Confirme na sua conta antes de agendar.' },
  ] },
  { title: 'Como responder: 7 regras de ouro', blocks: [
    { list: ['**Garantia obrigatória** (dinheiro, segurança) → hook ou portão em código, não prompt.', '**"Primeiro passo"** → a correção proporcional e barata (descrição, critério explícito), não infraestrutura nova.', 'Ataque a **causa raiz** mostrada nos logs do enunciado.', 'Desconfie de **sentimento** e **autoconfiança** como critério.', '**Janela maior** não resolve atenção diluída.', 'Falhas devem ser **visíveis e estruturadas**.', 'Alternativas com flags ou variáveis estranhas costumam ser **inventadas**.'] },
    { example: { situation: 'Várias alternativas parecem tecnicamente possíveis.', answer: 'Escolha a mais confiável em produção e proporcional ao problema.', why: 'A prova mede julgamento de arquitetura, não memorização.' } },
  ] },
  { title: 'Plano de estudo sugerido', blocks: [
    { flow: ['Ler a visão geral', 'Domínio 1 (27%)', 'Domínios 3 e 4 (20% cada)', 'Domínio 2 (18%)', 'Domínio 5 (15%)', 'Simulados e revisão de erros', 'Modo Prova cronometrado'], title: 'Ordem pelo peso' },
    { tip: 'Pratique de verdade: monte um agente com ferramentas, um `CLAUDE.md` com regras, uma skill com `context: fork`, um servidor MCP e uma extração com esquema e lote.' },
  ] },
  { title: 'O que NÃO cai', blocks: [
    { list: ['Fine-tuning e treinamento de modelos', 'Autenticação, cobrança e gestão de conta', 'Hospedagem de servidores MCP e nuvem específica', 'Arquitetura interna do modelo, RLHF, Constitutional AI', 'Embeddings e bancos vetoriais', 'Computer use e visão', 'Streaming / SSE', 'Rate limits e cálculo de preços', 'Detalhes de prompt caching e de tokenização'] },
  ] },
];

export const scenarios: { name: string; story: string; tools: string; domains: number[]; focus: string[] }[] = [
  { name: 'Customer Support Resolution Agent', story: 'Agente de suporte para devoluções, cobranças e contas, com meta de 80% ou mais de resolução no primeiro contato.', tools: '`get_customer`, `lookup_order`, `process_refund`, `escalate_to_human`', domains: [1, 2, 5], focus: ['Verificar identidade antes de agir', 'Critérios de escalonamento', 'Erros estruturados'] },
  { name: 'Code Generation with Claude Code', story: 'Time usa Claude Code para gerar, refatorar, depurar e documentar.', tools: '`CLAUDE.md`, comandos, skills, plan mode', domains: [3, 5], focus: ['Hierarquia de configuração', 'Plan mode', 'Regras por caminho'] },
  { name: 'Multi-Agent Research System', story: 'Coordenador delega a busca, análise, síntese e relatório com citações.', tools: 'Subagentes e ferramentas de pesquisa', domains: [1, 2, 5], focus: ['Decomposição', 'Contexto explícito', 'Proveniência e erros'] },
  { name: 'Developer Productivity with Claude', story: 'Ferramentas para explorar código desconhecido e automatizar tarefas.', tools: '`Read`, `Write`, `Bash`, `Grep`, `Glob`, MCP', domains: [2, 3, 1], focus: ['Escolha de ferramenta', 'MCP', 'Contexto em bases grandes'] },
  { name: 'Claude Code for Continuous Integration', story: 'Revisão de código, geração de testes e feedback em pull requests.', tools: '`-p`, `--output-format json`, `--json-schema`', domains: [3, 4], focus: ['Execução não interativa', 'Falsos positivos', 'Revisor independente'] },
  { name: 'Structured Data Extraction', story: 'Extrair dados de documentos, validar com JSON Schema e integrar a outros sistemas.', tools: 'Tool use, esquemas, Batch API', domains: [4, 5], focus: ['Campos nullable', 'Validação e retry', 'Revisão humana'] },
];

export const glossary: [string, string][] = [
  ['Agentic loop', 'Ciclo pedir → executar ferramenta → devolver resultado → repetir.'],
  ['AgentDefinition', 'Configuração de um subagente: descrição, prompt, ferramentas.'],
  ['allowedTools', 'Ferramentas pré-aprovadas no Agent SDK.'],
  ['Case facts', 'Bloco persistente com fatos transacionais, fora do resumo.'],
  ['CLAUDE.md', 'Arquivo de memória/instruções carregado pelo Claude Code.'],
  ['context: fork', 'Roda a skill em um subagente isolado.'],
  ['custom_id', 'Identificador que casa requisição e resposta em um lote.'],
  ['Few-shot', 'Exemplos no prompt para mostrar formato e julgamento.'],
  ['fork_session', 'Cria uma ramificação da conversa.'],
  ['Hook', 'Código executado em eventos do agente (PreToolUse, PostToolUse).'],
  ['Hub-and-spoke', 'Coordenador no centro; subagentes só falam com ele.'],
  ['isError', 'Sinalizador MCP de falha na execução da ferramenta.'],
  ['Lost in the middle', 'Informação no meio de contextos longos é mais ignorada.'],
  ['MCP', 'Model Context Protocol: padrão para conectar ferramentas, recursos e prompts.'],
  ['Plan mode', 'Explora e propõe sem alterar arquivos.'],
  ['Prompt chaining', 'Sequência fixa de chamadas, cada uma usando a anterior.'],
  ['Provenance', 'Rastro de origem de cada afirmação.'],
  ['Resource (MCP)', 'Conteúdo exposto por um servidor, como um catálogo.'],
  ['stop_reason', 'Por que o modelo parou; guia o loop.'],
  ['Strict tool use', 'Garante que a entrada da ferramenta siga o esquema.'],
  ['Subagent', 'Agente delegado, com contexto próprio.'],
  ['tool_choice', 'Controla se e qual ferramenta o modelo chama.'],
];
