import type { DomainContent } from './types';

const content: DomainContent = {
  domain: 5,
  intro: 'Manter o que importa no contexto, saber quando chamar um humano, propagar falhas com honestidade e preservar a origem das informações.',
  mantra: 'Nunca perca um número, nunca esconda uma falha, nunca separe o fato da fonte.',
  topics: [
    { id: '5.1', title: 'Preservar contexto em conversas longas', priority: 'medium', summary: 'Resumos apagam detalhes; guarde fatos críticos à parte.', blocks: [
      { layers: [['Case facts (sempre no topo)', 'Pedido 991 · R$ 129,90 · entregue 02/03 · cliente quer estorno'], ['Histórico resumido', 'O que já foi conversado'], ['Turnos recentes', 'Mensagens completas'], ['Resultados de ferramentas aparados', 'Só os campos relevantes']], title: 'Como montar o contexto' },
      { list: ['Resumo progressivo transforma valores e datas em frases vagas.', '**Lost in the middle**: o meio de um texto longo é mais ignorado. Ponha o resumo dos achados no início e use cabeçalhos.', 'Documentos longos primeiro, pergunta no fim.', 'Ferramenta devolve 40 campos e você usa 5? Apare antes de entrar no contexto.', 'Envie o histórico necessário: a API não lembra por você.'] },
      { key: 'Contexto é orçamento: o menor conjunto de tokens de alto sinal.' },
    ] },
    { id: '5.2', title: 'Escalonamento e ambiguidade', priority: 'medium', summary: 'Escale por limites reais, não por humor ou confiança declarada.', blocks: [
      { tree: [['Cliente pede um humano', 'Escalar imediatamente'], ['Política omissa ou exceção', 'Escalar'], ['Sem progresso possível', 'Escalar'], ['Frustrado, mas o caso é simples', 'Reconhecer e resolver; escalar se insistir'], ['Vários cadastros encontrados', 'Pedir outro identificador']], title: 'Árvore de decisão' },
      { versus: { bad: ['Escalar por sentimento negativo', 'Usar a confiança que o modelo declara', 'Escolher o cadastro mais recente'], good: ['Critérios explícitos no system prompt', 'Few-shot de quando escalar ou resolver', 'Perguntar antes de agir'] } },
    ] },
    { id: '5.3', title: 'Propagação de erros entre agentes', priority: 'medium', summary: 'O coordenador precisa de contexto da falha para decidir.', blocks: [
      { code: '{\n  "status": "partial_failure",\n  "failure_type": "timeout",\n  "attempted_query": "AI impact on music industry 2025",\n  "partial_results": ["..."],\n  "alternatives": ["restringir o período", "usar base acadêmica"]\n}', title: 'Erro estruturado de um subagente' },
      { flow: ['Falha transitória no subagente', 'Recuperar localmente', 'Não resolveu: reportar contexto + parciais', 'Coordenador decide', 'Relatório anota lacunas'], title: 'Caminho de uma falha' },
      { trace: [{ who: "coordenador → Agent", body: "{\"subagent\": \"busca\", \"prompt\": \"Estudos sobre o impacto de IA na indústria musical, 2023-2025. Devolva afirmação, URL e data.\"}", note: "Pedido completo: o subagente não vê a conversa do coordenador." }, { who: "subagente de busca", body: "{\n  \"status\": \"partial_failure\",\n  \"failure_type\": \"timeout\",\n  \"attempted_query\": \"AI impact music industry 2023-2025\",\n  \"partial_results\": [{\"claim\": \"...\", \"source_url\": \"https://...\", \"published\": \"2024-06\"}],\n  \"alternatives\": [\"restringir a 2025\", \"usar base acadêmica\"]\n}", note: "Já tentou de novo localmente. Em vez de `[]` como sucesso, devolve o que conseguiu e o que pode ser feito." }, { who: "coordenador → Agent", body: "{\"subagent\": \"busca\", \"prompt\": \"Mesma pesquisa, só 2025, em base acadêmica.\"}", note: "O coordenador **decide** com base no tipo de falha: aqui, tentar a alternativa." }, { who: "relatório", body: "\"Cobertura: 2025 completo; 2023-2024 parcial (timeout na busca geral).\"", note: "A lacuna aparece no resultado final. Ninguém lê \"não há estudos\" quando o certo é \"não consegui procurar tudo\"." }], title: "Uma falha atravessando o sistema" },
      { versus: { bad: ['Devolver vazio como sucesso', 'Derrubar o fluxo inteiro por uma falha', '"search unavailable" sem detalhes'], good: ['Tipo, tentativa, parciais e alternativas', 'Seguir com resultados parciais', 'Anotar cobertura no relatório'] } },
    ] },
    { id: '5.4', title: 'Explorar bases de código grandes', priority: 'low', summary: 'Em sessões longas o contexto degrada.', blocks: [
      { p: 'Sintoma: o agente passa a falar em "padrões típicos" em vez das classes que ele mesmo encontrou.' },
      { table: [['Remédio', 'Como ajuda'], ['Scratchpad em arquivo', 'Achados sobrevivem aos limites de contexto'], ['Subagentes', 'A exploração verbosa fica fora da conversa principal'], ['`/compact`', 'Reduz o histórico'], ['Resumo entre fases', 'Injeta só o essencial na próxima'], ['Manifesto de estado', 'Permite recuperar após uma queda']] },
      { flow: ['Cada agente exporta estado', 'Coordenador lê o manifesto', 'Retoma e injeta nos prompts'], title: 'Recuperação após falha' },
    ] },
    { id: '5.5', title: 'Revisão humana e calibração', priority: 'medium', summary: 'Uma média alta pode esconder um segmento ruim.', blocks: [
      { table: [['Tipo de documento (exemplo ilustrativo)', 'Volume', 'Acerto'], ['Faturas padrão', '90%', '99%'], ['Contratos digitalizados', '8%', '85%'], ['Manuscritos', '2%', '55%'], ['**Média ponderada**', '100%', '**97%**']] },
      { list: ['Meça por **tipo de documento** e por **campo** antes de automatizar.', 'Confiança por campo, calibrada com um conjunto rotulado.', 'Amostragem estratificada dos itens de alta confiança, de forma contínua.', 'Priorize revisores para baixa confiança e fontes contraditórias.'] },
    ] },
    { id: '5.6', title: 'Proveniência e incerteza', priority: 'low', summary: 'Cada afirmação carrega fonte e data até o relatório final.', blocks: [
      { code: '{\n  "claim": "Mercado cresceu 12%",\n  "source_url": "https://...",\n  "document": "Relatório anual",\n  "excerpt": "…",\n  "published": "2025-04"\n}', title: 'Mapeamento afirmação → fonte' },
      { list: ['Números conflitantes: mostre **os dois**, com atribuição. Nunca escolha ou tire média em silêncio.', 'Datas evitam confundir mudança ao longo do tempo com contradição.', 'Separe achados consolidados de contestados.', 'Formate conforme o conteúdo: dados em tabela, notícias em prosa, achados técnicos em lista.'] },
    ] },
  ],
};
export default content;
