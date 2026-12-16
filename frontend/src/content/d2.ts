import type { DomainContent } from './types';

const content: DomainContent = {
  domain: 2,
  intro: 'Como desenhar ferramentas que o modelo escolhe corretamente, que falham de forma útil e que são configuradas do jeito certo via MCP.',
  mantra: 'Descrição clara, erro informativo, poucas ferramentas por papel.',
  topics: [
    { id: '2.1', title: 'Descrições e fronteiras de ferramentas', priority: 'high', summary: 'A descrição é o principal critério que o modelo usa para escolher uma ferramenta.', blocks: [
      { versus: { bad: ['`"Retrieves customer information"`', 'Duas ferramentas com descrições quase iguais', 'Parâmetro chamado `data`'], good: ['O que faz, quando usar e quando **não** usar', 'Formatos de entrada, exemplos e casos de borda', 'Parâmetros sem ambiguidade (`order_id`)'] } },
      { diff: { variants: [{ label: "JSON", bad: "{\n  \"name\": \"get_info\",\n  \"description\": \"Retrieves information\",\n  \"input_schema\": {\n    \"type\": \"object\",\n    \"properties\": {\"data\": {\"type\": \"string\"}}\n  }\n}", good: "{\n  \"name\": \"lookup_order\",\n  \"description\": \"Busca um pedido pelo número (formato #12345). Use para status, itens e entrega de um pedido. NÃO use para dados cadastrais: para isso use get_customer. Retorna status, itens, datas e valor.\",\n  \"input_schema\": {\n    \"type\": \"object\",\n    \"properties\": {\"order_id\": {\"type\": \"string\", \"description\": \"Ex.: #12345\"}},\n    \"required\": [\"order_id\"]\n  }\n}" }], note: "O \"antes\" não diz o que a ferramenta faz, quando usá-la nem o que é `data`. O \"depois\" diz o propósito, quando **não** usar (e qual usar no lugar), o formato da entrada e o que volta." }, title: "Definição de ferramenta: vaga ou completa" },
      { table: [['Problema', 'Correção'], ['Duas ferramentas sobrepostas', 'Renomear e redescrever (`analyze_content` → `extract_web_results`)'], ['Ferramenta genérica com `mode`', 'Dividir em ferramentas específicas'], ['Três chamadas sempre encadeadas', 'Consolidar (`schedule_event`)'], ['Muitos serviços com `search`', 'Namespacing: `jira_issues_search`'], ['Escolha enviesada por uma palavra', 'Revisar o system prompt']] },
      { tip: 'Em "qual o **primeiro passo** mais eficaz?" para escolha errada de ferramenta, melhore a descrição antes de few-shot, roteador ou fusão.' },
    ] },
    { id: '2.2', title: 'Erros estruturados no MCP', priority: 'medium', summary: 'O erro deve dizer o que houve, se vale repetir e o que fazer.', blocks: [
      { table: [['Categoria', 'Exemplo', 'Repetir?', 'Reação'], ['transient', 'timeout, serviço fora', 'Sim', 'Tentar de novo'], ['validation', 'data em formato errado', 'Após corrigir', 'Ajustar a entrada'], ['business', 'fora do prazo de devolução', 'Não', 'Explicar ao cliente'], ['permission', 'sem acesso', 'Não', 'Escalar']] },
      { code: '{\n  "isError": true,\n  "content": [{"type": "text", "text": "{\\"errorCategory\\": \\"business\\", \\"isRetryable\\": false, \\"message\\": \\"Pedido fora do prazo de 30 dias.\\"}"}]\n}', title: 'Resultado de erro de uma ferramenta MCP' },
      { h: 'Dois canais no MCP' },
      { list: ['**Erro de protocolo** (JSON-RPC): ferramenta inexistente, requisição malformada.', '**Erro de execução** (`isError: true`): falha de API, entrada inválida, regra de negócio. O modelo vê e pode se corrigir.'] },
      { versus: { bad: ['"Operation failed" para tudo', 'Erro quando a busca não achou nada', 'Lista vazia quando o acesso falhou'], good: ['Categoria + `isRetryable` + mensagem', 'Sucesso com lista vazia', 'Recuperar falha transitória localmente'] } },
      { key: '"Procurei e não há nada" é resposta. "Não consegui procurar" é falha.' },
    ] },
    { id: '2.3', title: 'Distribuição de ferramentas e tool_choice', priority: 'medium', summary: 'Cada agente recebe só o necessário; tool_choice controla se e qual ferramenta é chamada.', blocks: [
      { table: [['`tool_choice`', 'Comportamento', 'Uso'], ['`{"type": "auto"}`', 'Pode responder em texto', 'Conversa normal (padrão com ferramentas)'], ['`{"type": "any"}`', 'Obrigado a chamar alguma', 'Saída estruturada garantida, tipo desconhecido'], ['`{"type": "tool", "name": "x"}`', 'Obrigado a chamar `x`', 'Forçar o primeiro passo, depois voltar a `auto`'], ['`{"type": "none"}`', 'Não chama', 'Só texto']] },
      { note: 'A documentação atual diz que `any` e `tool` são rejeitados com extended thinking manual e por alguns modelos novos. O guia trata como disponíveis.' },
      { list: ['Ferramentas demais (18 em vez de 4–5) pioram a escolha.', 'Agente com ferramenta fora do seu papel tende a usá-la mal.', 'Troque ferramentas genéricas por restritas: `fetch_url` → `load_document` que valida a URL.', 'Exceção controlada: dar à síntese um `verify_fact` para os casos simples e frequentes; casos complexos seguem pelo coordenador.'] },
      { key: 'Menor privilégio: o necessário para o papel, nada além.' },
    ] },
    { id: '2.4', title: 'Integrar servidores MCP', priority: 'medium', summary: 'Escopo certo para cada servidor e segredos fora do repositório.', blocks: [
      { layers: [['Projeto: `.mcp.json`', 'Versionado; vale para o time. Cada pessoa aprova no primeiro uso.'], ['Usuário: `~/.claude.json`', 'Pessoal, em todos os seus projetos.'], ['Local: `~/.claude.json` (por projeto)', 'Escopo padrão; só você, só neste projeto.']], title: 'Escopos de configuração' },
      { code: '{\n  "mcpServers": {\n    "issues": {\n      "type": "http",\n      "url": "${ISSUES_URL:-https://issues.example.com/mcp}",\n      "headers": {"Authorization": "Bearer ${ISSUES_TOKEN}"}\n    }\n  }\n}', title: '.mcp.json com variáveis de ambiente' },
      { table: [['Primitiva MCP', 'Quem controla', 'Para quê'], ['Tools', 'Modelo', 'Executar ações'], ['Resources', 'Aplicação', 'Expor conteúdo e catálogos (docs, esquemas, issues)'], ['Prompts', 'Usuário', 'Modelos de pedido, em geral como comandos']] },
      { list: ['Ferramentas de todos os servidores ficam disponíveis ao mesmo tempo.', 'Integração comum (Jira, GitHub): use servidor existente. Próprio só para fluxos específicos do time.', 'Se o agente prefere `Grep` à sua ferramenta MCP, enriqueça a descrição dela.'] },
      { table: [['Primitiva MCP', 'Quem controla', 'Use para', 'Exemplo'], ['**Tool**', 'O modelo decide chamar', 'Ações e consultas com parâmetros', '`process_refund`, `run_query`'], ['**Resource**', 'A aplicação lê e põe no contexto', 'Dados de referência para ler', 'Schema do banco, catálogo de documentos, política'], ['**Prompt**', 'A pessoa aciona', 'Modelos de pedido prontos', '`/revisar-contrato`']] },
      { tree: [['Tem efeito colateral?', 'Tool'], ['O modelo escolhe filtros ou parâmetros?', 'Tool'], ['É conteúdo para ler, que o app pode carregar?', 'Resource'], ['É um modelo que a pessoa escolhe num menu?', 'Prompt']], title: 'Tool, resource ou prompt?' },
      { tip: 'O agente faz várias chamadas `list_*` e `describe_*` antes de trabalhar? Publique o catálogo ou o schema como **resource**: ele vê o mapa sem explorar, e a ação continua sendo uma tool.' },
      { note: '`${VAR}` no `.mcp.json` é lido no ambiente que executa. Funciona na sua máquina e falha no CI? Falta definir o segredo no CI; não versione o token.' },
    ] },
    { id: '2.5', title: 'Ferramentas nativas', priority: 'low', summary: 'Saber qual usar: procurar conteúdo, procurar arquivo, ler, editar.', blocks: [
      { table: [['Ferramenta', 'Para quê', 'Exemplo'], ['`Grep`', 'Buscar **dentro** dos arquivos', 'Quem chama `chargeCard`?'], ['`Glob`', 'Buscar por **nome/caminho**', '`**/*.test.tsx`'], ['`Read`', 'Ler arquivo', 'Seguir um import'], ['`Write`', 'Criar ou sobrescrever', 'Arquivo novo'], ['`Edit`', 'Alteração pontual por texto **único**', 'Trocar um trecho'], ['`Bash`', 'Comandos', 'Rodar testes']] },
      { flow: ['`Grep` acha pontos de entrada', '`Read` segue os imports', '`Grep` rastreia nomes exportados'], title: 'Explorar um código desconhecido' },
      { tip: '`Edit` falhou por texto repetido? Inclua mais contexto para ficar único; sem âncora única, `Read` + `Write`.' },
      { trap: 'Ler o repositório inteiro de uma vez enche o contexto sem necessidade.' },
    ] },
  ],
};
export default content;
