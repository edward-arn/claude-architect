import type { DomainContent } from './types';

const content: DomainContent = {
  domain: 4,
  intro: 'Prompts precisos, saídas que respeitam um esquema, validação, processamento em lote e revisão em várias passadas.',
  mantra: 'Esquema garante a forma; só validação garante o sentido.',
  topics: [
    { id: '4.1', title: 'Critérios explícitos e falsos positivos', priority: 'low', summary: 'Diga exatamente o que reportar e o que ignorar.', blocks: [
      { versus: { bad: ['"Seja conservador"', '"Só reporte se tiver alta confiança"', '"Verifique se os comentários estão corretos"'], good: ['"Reporte bugs e segurança; ignore estilo"', 'Severidade definida com exemplo de código', '"Sinalize só quando o comentário contradiz o código"'] } },
      { p: 'Uma categoria cheia de falsos positivos derruba a confiança em **todas**. Desative-a temporariamente enquanto melhora o critério.' },
      { tip: 'Prompt claro: diga o que fazer, o motivo e como reconhecer um caso.' },
    ] },
    { id: '4.2', title: 'Few-shot', priority: 'medium', summary: 'Poucos exemplos bem escolhidos ensinam formato e julgamento.', blocks: [
      { list: ['É a técnica mais eficaz quando instruções detalhadas ainda dão resultado inconsistente.', 'Foque nos casos **ambíguos** e explique por que uma ação venceu a outra.', 'Varie os exemplos: estruturas de documento diferentes, campo ausente.', 'Mostre também o que **não** é problema.'] },
      { code: '<examples>\n  <example>\n    <input>"O fone chegou quebrado e quero outro"</input>\n    <reasoning>Defeito na chegada, com política clara.</reasoning>\n    <action>start_replacement</action>\n  </example>\n  <example>\n    <input>"Parou de funcionar depois de 8 meses"</input>\n    <reasoning>Não é devolução: passou o prazo, é garantia.</reasoning>\n    <action>open_warranty_claim</action>\n  </example>\n</examples>', title: 'Exemplos delimitados em XML' },
      { note: 'O guia fala em 2–4 exemplos; a documentação atual sugere 3–5. O essencial: poucos, relevantes e diversos.' },
    ] },
    { id: '4.3', title: 'Saída estruturada com esquemas', priority: 'high', summary: 'Use tool use com JSON Schema (ou structured outputs) para garantir a forma.', blocks: [
      { diff: { variants: [{ label: "JSON", bad: "{\n  \"name\": \"record_invoice\",\n  \"input_schema\": {\n    \"type\": \"object\",\n    \"properties\": {\n      \"invoice_number\": {\"type\": \"string\"},\n      \"due_date\": {\"type\": \"string\"},\n      \"category\": {\"type\": \"string\"}\n    },\n    \"required\": [\"invoice_number\", \"due_date\", \"category\"]\n  }\n}", good: "{\n  \"name\": \"record_invoice\",\n  \"strict\": true,\n  \"input_schema\": {\n    \"type\": \"object\",\n    \"additionalProperties\": false,\n    \"properties\": {\n      \"invoice_number\": {\"type\": \"string\"},\n      \"due_date\": {\"type\": [\"string\", \"null\"]},\n      \"category\": {\"type\": \"string\",\n                   \"enum\": [\"goods\", \"services\", \"other\", \"unclear\"]},\n      \"category_detail\": {\"type\": [\"string\", \"null\"]}\n    },\n    \"required\": [\"invoice_number\", \"due_date\", \"category\", \"category_detail\"]\n  }\n}" }], note: "No \"antes\", uma nota sem vencimento **obriga** o modelo a escrever uma data, e `category` aceita qualquer texto. No \"depois\", `null` é uma resposta válida para o que não consta, o `enum` fecha as categorias (com `other` e `unclear` como saída) e `strict` garante que a entrada siga o esquema." }, title: "Campo que pode faltar: obrigatório (força invenção) ou anulável" },
      { table: [['Garante', 'NÃO garante'], ['JSON válido e tipos corretos', 'Que a soma dos itens bata com o total'], ['Campos obrigatórios presentes', 'Que o valor esteja no campo certo'], ['Valores dentro do enum', 'Que o dado exista de fato no documento']] },
      { list: ['Campo que pode não existir: **nullable/opcional**, para o modelo não inventar.', '`"other"` + campo de detalhe para categorias novas; `"unclear"` para casos ambíguos.', 'Recusa ou `max_tokens` ainda podem quebrar o formato.', 'Alternativa atual sem ferramenta: `output_config.format` com `json_schema`.'] },
      { key: 'Erro de sintaxe o esquema elimina. Erro semântico exige validação sua.' },
    ] },
    { id: '4.4', title: 'Validação, retry e feedback', priority: 'medium', summary: 'Repita com o erro específico, e saiba quando repetir não adianta.', blocks: [
      { flow: ['Extrair', 'Validar (esquema + regras)', 'Falhou? reenviar documento + saída + erro', 'Passou: seguir'], loop: 'poucas tentativas', title: 'Loop de validação' },
      { tree: [['Erro de formato ou estrutura', 'Retry com a mensagem de erro'], ['Informação não está no documento', 'Não repetir: marcar ausente ou revisão humana'], ['Fonte contraditória', 'Sinalizar `conflict_detected`']], title: 'Vale a pena tentar de novo?' },
      { list: ['`calculated_total` ao lado de `stated_total` revela inconsistências.', '`detected_pattern` em cada achado permite medir o que gera falsos positivos.'] },
      { table: [['Sinal', 'Causa', 'Correção'], ['`stop_reason: "max_tokens"` e JSON cortado', 'A saída não cabe', 'Dividir a tarefa, unir e conferir a contagem'], ['JSON completo, campo errado', 'Erro de conteúdo', 'Retry com o erro específico'], ['Campo ausente porque a fonte não o traz', 'Não há o que extrair', 'Campo nullable; não repetir'], ['JSON inválido sem corte', 'Formato pedido só em texto', 'Tool use ou structured outputs']] },
      { trap: 'Saída truncada não se resolve repetindo o mesmo pedido nem fechando os colchetes em código. Confira o `stop_reason` **antes** de mexer no prompt.' },
    ] },
    { id: '4.5', title: 'Processamento em lote (Message Batches)', priority: 'high', summary: 'Metade do preço em troca de resposta assíncrona.', blocks: [
      { table: [['Característica', 'Valor'], ['Desconto', '50%'], ['Janela', 'até 24 h, sem garantia de latência'], ['Correlação', '`custom_id` (a ordem não é garantida)'], ['Resultados', '`succeeded`, `errored`, `canceled`, `expired`'], ['Limitação', 'Sem loop de ferramenta do cliente dentro de uma requisição']] },
      { tabs: [{ label: "Java", code: "BatchCreateParams.Builder batch = BatchCreateParams.builder();\nfor (Document doc : documents) {\n    batch.addRequest(BatchCreateParams.Request.builder()\n            .customId(\"doc-\" + doc.id())\n            .params(BatchCreateParams.Request.Params.builder()\n                    .model(Model.CLAUDE_SONNET_5_5)\n                    .maxTokens(1024L)\n                    .addUserMessage(doc.text())\n                    .build())\n            .build());\n}\nMessageBatch created = client.messages().batches().create(batch.build());" }, { label: "Python", code: "batch = client.messages.batches.create(\n    requests=[\n        {\n            \"custom_id\": f\"doc-{doc.id}\",  # é por ele que você casa a resposta\n            \"params\": {\n                \"model\": \"claude-sonnet-5-5\",\n                \"max_tokens\": 1024,\n                \"messages\": [{\"role\": \"user\", \"content\": doc.text}],\n            },\n        }\n        for doc in documents\n    ]\n)\n\n# Mais tarde, quando o lote terminar (a ordem não é garantida):\nfor item in client.messages.batches.results(batch.id):\n    if item.result.type == \"succeeded\":\n        save(item.custom_id, item.result.message)\n    else:  # errored, canceled ou expired: reenviar só estes\n        retry.append(item.custom_id)" }], title: "Criar um lote (Java e Python)" },
      { versus: { bad: ['Checagem que bloqueia o merge', 'Cliente esperando na tela'], good: ['Relatório noturno', 'Auditoria semanal', 'Geração de testes de madrugada'] } },
      { layers: [['Espera até o envio', 'no máximo 6 h (use 4 h para ter folga)'], ['Processamento', 'até 24 h'], ['Prazo prometido', '30 h']], title: 'Conta de SLA: espera + 24 h ≤ prazo' },
      { tip: 'Teste o prompt numa amostra antes do volume total e reenvie **apenas** os que falharam.' },
    ] },
    { id: '4.6', title: 'Revisão multi-instância e multi-passada', priority: 'medium', summary: 'Olhos novos e foco por partes.', blocks: [
      { hub: { center: 'PR com 14 arquivos', spokes: [['Passada A', 'arquivo 1'], ['Passada B', 'arquivo 2'], ['Passada …', 'demais arquivos'], ['Integração', 'fluxo entre arquivos']] }, title: 'Revisão em várias passadas' },
      { list: ['Janela maior **não** resolve diluição de atenção.', 'Autorrevisão é fraca: o modelo carrega o raciocínio que usou para gerar.', 'Instância independente, sem esse raciocínio, acha mais problemas.', 'Confiança por achado pode direcionar revisão, **se calibrada**.'] },
      { trap: 'Rodar três revisões e só reportar o que aparecer em duas **esconde** bugs reais detectados de forma intermitente.' },
    ] },
  ],
};
export default content;
