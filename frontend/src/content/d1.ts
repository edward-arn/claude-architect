import type { DomainContent } from './types';

const content: DomainContent = {
  domain: 1,
  intro: 'É o domínio de maior peso. Trata de como um agente decide, age e para; de como vários agentes cooperam; e de quando o comportamento precisa ser garantido por código.',
  mantra: 'O modelo decide o que fazer. O código garante o que nunca pode falhar.',
  topics: [
    { id: '1.1', title: 'O loop agêntico e o stop_reason', priority: 'high', summary: 'Um agente é um ciclo: pedir ao modelo, executar a ferramenta, devolver o resultado, repetir.', blocks: [
      { flow: ['Enviar `messages` + `tools`', 'Ler `stop_reason`', '`tool_use`: executar ferramentas', 'Anexar `tool_use` e `tool_result` ao histórico'], loop: 'repete até `end_turn`', title: 'Ciclo de um agente' },
      { p: 'A API é **stateless**: o modelo só sabe o que está em `messages`. Se o resultado da ferramenta não voltar no histórico, para o modelo ela nunca rodou.' },
      { table: [['stop_reason', 'Significado', 'O que o código faz'], ['`tool_use`', 'Quer executar ferramenta', 'Executa, devolve `tool_result`, chama de novo'], ['`end_turn`', 'Terminou naturalmente', 'Entrega a resposta'], ['`max_tokens`', 'Saída truncada', 'Aumenta o limite ou continua; nunca executa `tool_use` incompleto'], ['`stop_sequence`', 'Encontrou sequência de parada', 'Trata conforme a sequência'], ['`pause_turn`', 'Loop de ferramenta de servidor pausou', 'Reenvia o conteúdo para continuar'], ['`refusal`', 'Recusou', 'Trata como recusa, não como sucesso'], ['`model_context_window_exceeded`', 'Janela estourou', 'Trata como truncado']] },
      { code: "MessageCreateParams.Builder params = MessageCreateParams.builder()\n        .model(Model.CLAUDE_SONNET_5_5)\n        .maxTokens(4096L)\n        .addTool(lookupOrder)\n        .addUserMessage(question);\n\nwhile (true) {\n    Message response = client.messages().create(params.build());\n    params.addMessage(response); // o turno do assistente volta ao histórico\n\n    if (!response.stopReason().equals(Optional.of(StopReason.TOOL_USE))) {\n        break; // trate end_turn, max_tokens, refusal...\n    }\n    List<ContentBlockParam> results = response.content().stream()\n            .flatMap(block -> block.toolUse().stream())\n            .map(call -> ContentBlockParam.ofToolResult(ToolResultBlockParam.builder()\n                    .toolUseId(call.id())\n                    .content(run(call))\n                    .build()))\n            .toList();\n    params.addUserMessageOfContentBlockParams(results);\n}", title: "Loop mínimo em Java (SDK oficial)" },
      { list: ['Várias ferramentas no mesmo turno: **todos** os `tool_result` vão em **uma única** mensagem `user`, antes de qualquer texto.', 'Ferramenta falhou: devolva o resultado com `is_error: true`, não omita.', 'No Agent SDK, `max_turns` é rede de segurança. Se estourar, o resultado vem como `error_max_turns`: **não** é sucesso.'] },
      { versus: { bad: ['Procurar "terminei" no texto', 'Parar porque veio um bloco de texto', 'Usar limite de iterações como parada principal'], good: ['Decidir pelo `stop_reason`', 'Anexar cada resultado ao histórico', 'Limite apenas como proteção'] } },
      { key: 'A parada normal vem do `stop_reason`, nunca da linguagem natural.' },
    ] },
    { id: '1.2', title: 'Orquestração coordenador–subagentes', priority: 'high', summary: 'Um coordenador divide o trabalho, delega, junta e revisa.', blocks: [
      { hub: { center: 'Coordenador', spokes: [['Busca', 'pesquisa na web'], ['Análise', 'lê documentos'], ['Síntese', 'combina achados'], ['Relatório', 'escreve e cita']] }, title: 'Arquitetura hub-and-spoke' },
      { list: ['Toda comunicação passa pelo **coordenador**: observabilidade, tratamento de erro único e controle do que cada um vê.', 'O coordenador **escolhe** quais subagentes chamar conforme a complexidade. Pergunta simples não precisa do pipeline inteiro.', 'Divida o escopo por subtema ou tipo de fonte para evitar duplicação.', 'Refinamento iterativo: avaliar a síntese, achar lacunas, delegar buscas pontuais, sintetizar de novo.'] },
      { trap: 'Decomposição **estreita demais**: "IA nas indústrias criativas" virar apenas três subtarefas de artes visuais. Os subagentes funcionam bem; o erro está no que lhes foi pedido.' },
      { p: 'Multiagente consome muito mais tokens que um chat. Compensa em tarefas valiosas e paralelizáveis; é ruim quando cada passo depende do anterior.' },
      { example: { situation: 'O relatório sai coerente, mas ignora metade do tema.', answer: 'Revisar a decomposição do coordenador.', why: 'Quando todos os subagentes cumprem o pedido e falta cobertura, a falha é de delegação.' } },
    ] },
    { id: '1.3', title: 'Invocar subagentes e passar contexto', priority: 'high', summary: 'Subagente começa do zero: ele só sabe o que você escrever no pedido.', blocks: [
      { key: 'Subagentes **não herdam** o histórico do coordenador nem compartilham memória entre invocações.' },
      { list: ['Cole no prompt os achados anteriores que o subagente precisa.', 'Separe **conteúdo** de **metadados** (URL, documento, página) em formato estruturado.', 'Para paralelismo, emita **várias chamadas na mesma resposta** do coordenador.', 'Descreva objetivo e critérios de qualidade, não um roteiro passo a passo.', 'Um bom pedido tem: objetivo, formato de saída, ferramentas e fontes, limites.'] },
      { code: "// Subagente = outra chamada, com contexto e ferramentas próprios\nMessage review = client.messages().create(MessageCreateParams.builder()\n        .model(Model.CLAUDE_SONNET_5_5)\n        .maxTokens(4096L)\n        .system(\"Você é um revisor de segurança. Reporte arquivo, linha e risco.\")\n        .addTool(readFile)   // somente leitura: menor privilégio\n        .addTool(searchCode)\n        .addUserMessage(\"Revise o módulo de pagamentos. Achados anteriores: \" + findings)\n        .build());", title: "O conceito de subagente em Java" },
      { note: "O **Agent SDK não tem versão Java** (só Python e TypeScript); o código acima mostra o conceito com a Messages API. Na prova, o que importa são os nomes do SDK: cada subagente é um `AgentDefinition` com `description`, `prompt` e `tools`, e a ferramenta que o invoca (`Agent`) precisa estar em `allowedTools`." },
      { note: 'Divergência: o guia do exame chama a ferramenta de `Task` e exige `"Task"` em `allowedTools`. A documentação atual a chama de `Agent`. Reconheça os dois nomes.' },
    ] },
    { id: '1.4', title: 'Fluxos com garantia e repasse a humanos', priority: 'high', summary: 'Se a ordem é obrigatória, use um portão em código, não um pedido no prompt.', blocks: [
      { flow: ['`get_customer` verifica identidade', 'Portão em código: há ID verificado?', '`process_refund` liberado'], title: 'Pré-requisito programático' },
      { versus: { bad: ['"SEMPRE verifique antes" no system prompt', 'Few-shot mostrando a ordem certa', 'Pedir ao modelo que declare que verificou'], good: ['Bloquear a ferramenta até a verificação passar', 'Hook que nega a chamada', 'Validação dentro da própria ferramenta'] } },
      { p: 'Instrução em prompt tem taxa de falha **diferente de zero**. Quando o erro custa dinheiro ou segurança, isso não basta.' },
      { h: 'Pedidos com vários assuntos' },
      { p: 'Separe cada assunto, investigue (em paralelo quando independentes) com o contexto comum e responda **uma vez**, de forma unificada.' },
      { h: 'Repasse (handoff) para humanos' },
      { p: 'O atendente não vê a conversa. Envie um resumo estruturado:' },
      { code: '{\n  "customer_id": "C-4821",\n  "root_cause": "Cobrança duplicada no pedido 991",\n  "amount": 129.90,\n  "actions_taken": ["identidade verificada", "pedido consultado"],\n  "recommended_action": "Estornar a segunda cobrança"\n}', title: 'Resumo de repasse' },
      { tip: 'Pergunte: "o que acontece se isso falhar uma única vez?". Se for incidente, é código. Se for preferência de estilo, é prompt.' },
    ] },
    { id: '1.5', title: 'Hooks do Agent SDK', priority: 'high', summary: 'Hooks são código que roda antes ou depois de uma ferramenta, sem depender do modelo.', blocks: [
      { flow: ['Modelo pede a ferramenta', '**PreToolUse**: bloquear ou alterar', 'Ferramenta executa', '**PostToolUse**: transformar o resultado', 'Modelo lê o resultado'], title: 'Onde cada hook atua' },
      { table: [['Hook', 'Use para', 'Exemplo'], ['`PreToolUse`', 'Impedir ou ajustar a chamada', 'Negar reembolso acima de US$ 500 e mandar escalar'], ['`PostToolUse`', 'Normalizar o que volta', 'Converter timestamp Unix e códigos numéricos para um formato único']] },
      { code: "// Portão em código: roda antes da ferramenta, diga o que disser o prompt\nToolResultBlockParam execute(ToolUseBlock call, double amount) {\n    if (call.name().equals(\"process_refund\") && amount > 500) {\n        return ToolResultBlockParam.builder()\n                .toolUseId(call.id())\n                .content(\"Acima de 500: use escalate_to_human\")\n                .isError(true)\n                .build();\n    }\n    return ToolResultBlockParam.builder()\n            .toolUseId(call.id())\n            .content(run(call))\n            .build();\n}", title: "O conceito de bloqueio em Java" },
      { note: "Isto é um portão no **seu** loop, não um hook do Agent SDK, que não existe em Java. No SDK, o equivalente é um hook `PreToolUse`, registrado com um `HookMatcher`, que devolve `permissionDecision: \"deny\"` e `permissionDecisionReason`." },
      { list: ['`updatedInput` **substitui** a entrada inteira: copie os campos que não mudaram.', 'Em `PostToolUse`, `updatedToolOutput` troca a saída e `additionalContext` acrescenta informação.', 'O motivo do bloqueio ensina o modelo o que fazer em seguida.'] },
      { key: 'Hook = determinístico. Prompt = probabilístico.' },
    ] },
    { id: '1.6', title: 'Decompor tarefas', priority: 'medium', summary: 'Trabalho previsível vira cadeia fixa; trabalho aberto pede plano adaptativo.', blocks: [
      { flow: ['Revisar arquivo por arquivo', 'Passada de integração entre arquivos', 'Resumo final'], title: 'Prompt chaining (passos conhecidos)' },
      { flow: ['Mapear a estrutura', 'Priorizar áreas de maior impacto', 'Executar a próxima subtarefa', 'Atualizar o plano com o que descobriu'], loop: 'adapta a cada achado', title: 'Decomposição dinâmica (investigação)' },
      { table: [['Padrão', 'Quando usar'], ['Prompt chaining', 'Etapas fixas, com verificação entre elas'], ['Routing', 'Classificar e mandar para um prompt especializado'], ['Parallelization', 'Partes independentes (sectioning) ou várias tentativas (voting)'], ['Orchestrator-workers', 'Subtarefas só conhecidas em tempo de execução'], ['Evaluator-optimizer', 'Gerar, criticar e refinar com critérios claros']] },
      { tip: 'Comece pela solução mais simples. Só aumente a complexidade quando houver ganho comprovado.' },
    ] },
    { id: '1.7', title: 'Sessões: retomar e ramificar', priority: 'medium', summary: 'Retome quando o contexto ainda vale; recomece com resumo quando envelheceu.', blocks: [
      { table: [['Ação', 'Comando', 'Quando'], ['Retomar pelo nome', '`claude --resume auth-audit`', 'Nada relevante mudou'], ['Continuar a última', '`claude --continue`', 'A conversa mais recente da pasta'], ['Ramificar', '`--fork-session` / `fork_session`', 'Comparar duas abordagens a partir da mesma análise'], ['Sessão nova + resumo', 'novo `claude`', 'Resultados de ferramentas ficaram desatualizados']] },
      { flow: ['Análise compartilhada', 'Fork A: estratégia 1', 'Fork B: estratégia 2'], title: 'Fork: um ponto de partida, dois caminhos' },
      { trap: 'Fork ramifica a **conversa**, não os arquivos em disco.' },
      { key: 'Ao retomar depois de mudanças, diga ao agente **quais arquivos mudaram** para reanálise pontual.' },
    ] },
  ],
};
export default content;
