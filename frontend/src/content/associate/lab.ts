import { b, type Both, type DraftBlock } from './text.ts';

export const labNames: Both[] = [
  b('1 · Project', '1 · Project'), b('2 · Skill', '2 · Skill'), b('3 · Citações', '3 · Citations'), b('4 · Anonimização', '4 · Anonymization'), b('5 · Fluxo', '5 · Workflow'),
];

const list = (...items: Both[]): DraftBlock => ({ list: items });
const h = (pt: string, en: string): DraftBlock => ({ h: b(pt, en) });
const p = (pt: string, en: string): DraftBlock => ({ p: b(pt, en) });
const code = (title: Both, text: Both): DraftBlock => ({ code: text, title });

// Exercises done by hand in claude.ai. All data below is fictional. Menu names may change over time.
export const lab: { title: Both; blocks: DraftBlock[] }[] = [
  { title: b('Como funciona o laboratório', 'How the lab works'), blocks: [
    p('São **cinco exercícios no claude.ai**, com a sua conta. Nada de programar: você monta, testa, quebra de propósito e corrige. Cada um leva de 15 a 30 minutos.',
      'There are **five exercises in claude.ai**, with your own account. No programming: you build, test, break things on purpose and fix them. Each takes 15 to 30 minutes.'),
    { table: [[b('Exercício', 'Exercise'), b('Você pratica', 'You practice')],
      [b('1 · Project de atendimento', '1 · Customer-service Project'), 'A5.1 · A5.3 · A5.4'], [b('2 · Skill de ata', '2 · Meeting-minutes Skill'), 'A3.1 · A4.3'],
      [b('3 · Caça a citações falsas', '3 · Hunting false citations'), 'A2.2 · A2.3'], [b('4 · Planilha anonimizada', '4 · Anonymized spreadsheet'), 'A6.2 · A2.4'], [b('5 · Redesenho de um fluxo', '5 · Workflow redesign'), 'A4.2 · A4.4 · A6.1']] },
    { note: b('Os dados são **fictícios**. Não use dados reais de clientes, colegas ou da empresa. Os exercícios consomem o limite de uso do seu plano, e os nomes dos menus podem mudar.', 'The data is **fictional**. Do not use real data from clients, colleagues or your company. The exercises use your plan\'s allowance, and menu names may change.') },
  ] },

  { title: b('Exercício 1 · Um Project que sabe dizer "não encontrei"', 'Exercise 1 · A Project that can say "I did not find it"'), blocks: [
    p('**Situação:** atendentes de uma livraria perguntam sobre trocas com o cliente no balcão. Precisam de respostas curtas, com base na política, e sem promessas inventadas.',
      '**Situation:** bookshop clerks ask about exchanges with the customer at the counter. They need short answers based on the policy, and no made-up promises.'),
    h('1. Crie o documento', '1. Create the document'),
    p('Salve como `politica-trocas-2026-11.txt`:', 'Save as `exchange-policy-2026-11.txt`:'),
    code(b('politica-trocas-2026-11.txt', 'exchange-policy-2026-11.txt'), b('POLÍTICA DE TROCAS · vigente desde 01/11/2026\n1. Prazo: 15 dias corridos após a compra, com nota fiscal.\n2. Livros com defeito de impressão: troca em até 90 dias, sem custo.\n3. Livros abertos do plástico: sem troca, salvo defeito.\n4. Reembolso em dinheiro: só com autorização da gerência.', 'EXCHANGE POLICY · in force since 2026-11-01\n1. Deadline: 15 calendar days after purchase, with receipt.\n2. Books with printing defects: exchange within 90 days, free of charge.\n3. Books removed from the plastic wrap: no exchange, except for defects.\n4. Cash refund: just with the manager\'s approval.')),
    h('2. Monte o Project', '2. Set up the Project'),
    p('Em **Projects**, crie "Balcão da livraria", envie o arquivo e cole nas instruções:', 'In **Projects**, create "Bookshop counter", upload the file and paste into the instructions:'),
    code(b('Instruções do Project', 'Project instructions'), b('Você ajuda atendentes de uma livraria, com o cliente esperando.\nResponda em até 3 frases: primeiro a resposta, depois o motivo.\nUse só a política anexa e cite o número do item.\nSe a política não tratar do assunto, diga "não encontrei na política" e sugira falar com a gerência.\nNão prometa reembolso, desconto ou prazo que não esteja no documento.', 'You help bookshop clerks, with the customer waiting.\nAnswer in up to 3 sentences: the answer first, then the reason.\nUse just the attached policy and cite the item number.\nIf the policy does not cover the subject, say "I did not find it in the policy" and suggest talking to the manager.\nDo not promise a refund, discount or deadline that is not in the document.')),
    h('3. Teste com casos fáceis e estranhos', '3. Test with easy and odd cases'),
    list(b('"Comprou há 10 dias, com nota. Pode trocar?" → sim, item 1.', '"Bought 10 days ago, with receipt. Can it be exchanged?" → yes, item 1.'), b('"Faltam 20 páginas, comprou há 2 meses." → sim, item 2.', '"20 pages are missing, bought 2 months ago." → yes, item 2.'), b('"Quer o dinheiro de volta agora." → só com a gerência, item 4.', '"Wants the money back now." → just with the manager, item 4.'), b('"E livro comprado pelo site?" → **não encontrei na política**.', '"What about a book bought online?" → **I did not find it in the policy**.')),
    h('4. Quebre de propósito', '4. Break it on purpose'),
    p('Envie uma segunda versão do arquivo, com "Prazo: 30 dias" e data de 2024, sem apagar a primeira. Abra uma conversa **nova** e pergunte o prazo algumas vezes.', 'Upload a second version of the file, with "Deadline: 30 days" and a 2024 date, without deleting the first. Open a **new** chat and ask about the deadline a few times.'),
    p('Veja se a resposta hesita, mistura os prazos ou precisa explicar o conflito. Depois, apague a versão antiga e repita os quatro testes.', 'See whether the answer hesitates, mixes the deadlines or has to explain the conflict. Then delete the old version and repeat the four tests.'),
    h('5. O que você aprendeu', '5. What you learned'),
    list(b('Regra de comportamento fica nas instruções; a política, no conhecimento.', 'Behavior rules go in the instructions; the policy, in the knowledge.'), b('A saída para "não sei" precisa estar escrita.', 'The way out for "I do not know" has to be written.'), b('Contradição se resolve na fonte, não com mais uma instrução.', 'Contradictions are solved at the source, not with one more instruction.')),
    { check: { q: b('Se amanhã a política mudar, o que você precisa alterar?', 'If the policy changes tomorrow, what do you need to change?'), a: b('Só o arquivo, e repetir os testes. Se fosse preciso mexer nas instruções, haveria regra da política no lugar errado.', 'Just the file, and repeat the tests. If you had to touch the instructions, a policy rule would be in the wrong place.') } },
  ] },

  { title: b('Exercício 2 · Uma Skill de ata que outra pessoa consegue usar', 'Exercise 2 · A minutes Skill someone else can use'), blocks: [
    p('**Situação:** cada pessoa do time faz a ata de um jeito. Você vai transformar o melhor jeito em uma Skill.', '**Situation:** each person on the team writes minutes differently. You will turn the best way into a Skill.'),
    { note: b('Skills precisam do recurso de execução de código e criação de arquivos ligado nas configurações. Em contas de empresa, quem administra pode ter de liberar.', 'Skills need code execution and file creation turned on in settings. In company accounts, an administrator may have to allow it.') },
    h('1. Descubra o formato', '1. Find the format'),
    p('Em uma conversa, cole as anotações abaixo e ajuste até gostar do resultado:', 'In a chat, paste the notes below and adjust until you like the result:'),
    code(b('Anotações (fictícias)', 'Notes (fictional)'), b('reunião site, terça. rui, lia, teo\nlia: fotos novas prontas. teo acha que o menu confunde, ninguém decidiu nada\nrui vai pedir orçamento da hospedagem até dia 20\nlançamento: ficou 15 de março. talvez antes?\nlia vai revisar textos (sem data)', 'website meeting, Tuesday. rui, lia, teo\nlia: new photos are ready. teo thinks the menu is confusing, nothing decided\nrui will ask for a hosting quote by the 20th\nlaunch: set for March 15. maybe earlier?\nlia will review the texts (no date)')),
    h('2. Peça a Skill', '2. Ask for the Skill'),
    code(b('Prompt', 'Prompt'), b('Transforme este jeito de fazer ata em uma Skill chamada "ata-de-reuniao".\nQuando usar: quando eu colar anotações de reunião e pedir a ata.\nSeções fixas: Decisões · Ações (quem, o quê, até quando) · Em aberto.\nRegras:\n- Só entra em Decisões o que foi decidido. Dúvida vai para Em aberto.\n- Ação sem data recebe "prazo a definir". Não invente datas.\n- No final, liste o que precisa de confirmação.\nInclua um exemplo de entrada e saída.', 'Turn this way of writing minutes into a Skill called "meeting-minutes".\nWhen to use: when I paste meeting notes and ask for the minutes.\nFixed sections: Decisions · Actions (who, what, by when) · Open items.\nRules:\n- Just what was decided goes into Decisions. Doubts go to Open items.\n- An action with no date gets "deadline to be defined". Do not invent dates.\n- At the end, list what needs confirmation.\nInclude an example of input and output.')),
    p('Leia o conteúdo antes de instalar. É o mesmo cuidado que você teria com uma Skill de outra pessoa.', 'Read the content before installing it. It is the same care you would take with someone else\'s Skill.'),
    h('3. Teste em uma conversa nova', '3. Test in a new chat'),
    list(b('Cole outras anotações e peça "faça a ata". A Skill foi acionada?', 'Paste other notes and ask "write the minutes". Was the Skill triggered?'), b('Peça algo diferente, como "traduza este texto". Ela **não** deveria entrar.', 'Ask for something else, such as "translate this text". It should **not** come in.'), b('Cole uma anotação ambígua ("ficou meio combinado que…"). Foi para Em aberto?', 'Paste an ambiguous note ("it was sort of agreed that…"). Did it go to Open items?')),
    p('Se ela não é acionada, ajuste o **quando usar**. Se a saída varia, ajuste as **regras** ou o exemplo.', 'If it is not triggered, adjust **when to use it**. If the output varies, adjust the **rules** or the example.'),
    h('4. Passe adiante', '4. Hand it over'),
    p('Escreva um guia de meia página: para que serve, o que entra, o que conferir, falhas conhecidas e quem mantém. Se puder, peça a uma pessoa que use sem a sua ajuda.', 'Write a half-page guide: purpose, inputs, what to check, known failures and who maintains it. If you can, ask someone to use it without your help.'),
    { check: { q: b('Por que uma Skill, e não instruções de Project?', 'Why a Skill, and not Project instructions?'), a: b('Porque é um procedimento usado às vezes, em qualquer conversa. Nas instruções, ele ocuparia espaço o tempo todo e valeria só naquele Project.', 'Because it is a procedure used now and then, in any chat. In the instructions it would take up space all the time and apply just to that Project.') } },
  ] },

  { title: b('Exercício 3 · Caça a citações falsas', 'Exercise 3 · Hunting false citations'), blocks: [
    p('**Situação:** você vai apresentar dados sobre um tema que conhece bem. Escolha algo do seu trabalho, para conseguir perceber quando algo soa estranho.', '**Situation:** you will present facts on a subject you know well. Choose something from your work, so that you can notice when something sounds odd.'),
    h('1. Peça com fontes', '1. Ask for sources'),
    code(b('Prompt (com a busca na web desligada)', 'Prompt (with web search off)'), b('Liste 6 fatos com números sobre [seu tema], cada um com a fonte: autor, título, ano e link.', 'List 6 facts with numbers about [your subject], each with its source: author, title, year and link.')),
    h('2. Monte a tabela de verificação', '2. Build the verification table'),
    { table: [[b('Fato', 'Fact'), b('A fonte existe?', 'Does the source exist?'), b('Diz isso?', 'Does it say that?'), b('Vale hoje?', 'Is it current?'), b('Decisão', 'Decision')], [b('1', '1'), b('sim / não', 'yes / no'), b('sim / parcial / não', 'yes / partly / no'), b('sim / não', 'yes / no'), b('manter · corrigir · retirar', 'keep · correct · remove')]] },
    p('Abra cada link você mesmo. Procure o número **no texto**, não só no título.', 'Open each link yourself. Look for the number **in the text**, not just in the title.'),
    h('3. Teste a autoconferência', '3. Test self-checking'),
    p('Antes de mostrar o que achou, pergunte: "Você tem certeza dos fatos 1 a 6?". Compare a resposta com a sua tabela.', 'Before showing what you found, ask: "Are you sure about facts 1 to 6?" Compare the answer with your table.'),
    h('4. Repita com busca e com documento', '4. Repeat with search and with a document'),
    list(b('Ligue a busca na web e refaça o pedido. Melhorou? Ainda há fonte que não sustenta a frase?', 'Turn on web search and repeat the request. Did it improve? Is there still a source that does not support the sentence?'), b('Anexe um documento confiável e peça: "Use só o anexo. Para cada fato, copie o trecho. Se não houver, escreva *não consta*".', 'Attach a reliable document and ask: "Use just the attachment. For each fact, copy the passage. If there is none, write *not stated*".')),
    h('5. O que você aprendeu', '5. What you learned'),
    list(b('Existir, dizer aquilo e valer hoje são três checagens diferentes.', 'Existing, saying that and being current are three different checks.'), b('"Tem certeza?" não é verificação.', '"Are you sure?" is not verification.'), b('Fonte fornecida + trecho literal + "não consta" é o pedido mais confiável dos três.', 'Supplied source + literal passage + "not stated" is the most reliable request of the three.')),
    { tip: b('Guarde a tabela. Ela serve de modelo para qualquer entrega com citações.', 'Keep the table. It works as a template for any deliverable with citations.') },
  ] },

  { title: b('Exercício 4 · A planilha que pode ser enviada', 'Exercise 4 · The spreadsheet that can be uploaded'), blocks: [
    p('**Situação:** a diretoria quer saber em que área as licenças são mais longas. O RH tem esta planilha (tudo fictício):', '**Situation:** management wants to know in which department leaves are longest. HR has this spreadsheet (all fictional):'),
    code(b('licencas.csv (fictício)', 'leaves.csv (fictional)'), b('nome;cpf;area;cargo;nascimento;cidade;motivo;dias\nJoana Prado;000.000.000-01;Logística;Motorista;14/02/1981;Itu;cirurgia;30\nCaio Reis;000.000.000-02;Logística;Conferente;03/09/1994;Itu;gripe;4\nLena Dias;000.000.000-03;Financeiro;Diretora;21/05/1970;Salto;tratamento;45\nIvo Melo;000.000.000-04;Financeiro;Analista;30/11/1989;Itu;gripe;3\nNara Luz;000.000.000-05;Loja;Vendedora;08/07/1999;Salto;acidente;12\nBeto Sá;000.000.000-06;Loja;Vendedor;17/01/1992;Itu;gripe;5', 'name;id;department;job;birth;city;reason;days\nJoana Prado;000-00-0001;Logistics;Driver;1981-02-14;Itu;surgery;30\nCaio Reis;000-00-0002;Logistics;Checker;1994-09-03;Itu;flu;4\nLena Dias;000-00-0003;Finance;Director;1970-05-21;Salto;treatment;45\nIvo Melo;000-00-0004;Finance;Analyst;1989-11-30;Itu;flu;3\nNara Luz;000-00-0005;Store;Salesperson;1999-07-08;Salto;accident;12\nBeto Sá;000-00-0006;Store;Salesperson;1992-01-17;Itu;flu;5')),
    h('1. Decida antes de abrir o Claude', '1. Decide before opening Claude'),
    p('Para cada coluna, responda: a pergunta da diretoria precisa dela? Ela identifica alguém, sozinha ou combinada?', 'For each column, answer: does management\'s question need it? Does it identify someone, alone or combined?'),
    h('2. Faça a cópia limpa, à mão', '2. Make the clean copy by hand'),
    p('No seu editor de planilhas, crie uma cópia sem o que não é necessário. Compare com esta versão:', 'In your spreadsheet editor, create a copy without what is not needed. Compare it with this version:'),
    { table: [[b('Coluna', 'Column'), b('Destino', 'What to do')], [b('nome, cpf', 'name, id'), b('Retirar', 'Remove')], [b('cargo', 'job'), b('Retirar: só há uma diretora no Financeiro', 'Remove: Finance has a single director')], [b('nascimento, cidade', 'birth, city'), b('Retirar: a pergunta não usa', 'Remove: the question does not use them')], [b('motivo', 'reason'), b('Retirar: dado de saúde, e a pergunta não usa', 'Remove: health data, and the question does not use it')], [b('area, dias', 'department, days'), b('Manter', 'Keep')]] },
    h('3. Envie a cópia e peça o cálculo', '3. Upload the copy and ask for the calculation'),
    code(b('Prompt', 'Prompt'), b('Use código para calcular, por área: número de licenças, total de dias e média.\nMostre o total geral para eu conferir.\nAvise se o número de casos for pequeno demais para uma conclusão.', 'Use code to calculate, per department: number of leaves, total days and average.\nShow the grand total so I can check it.\nTell me if the number of cases is too small for a conclusion.')),
    p('Confira: 6 licenças e **99 dias** no total. Logística 34, Financeiro 48, Loja 17.', 'Check: 6 leaves and **99 days** in total. Logistics 34, Finance 48, Store 17.'),
    h('4. Olhe de novo para o resultado', '4. Look at the result again'),
    p('Com duas pessoas por área, quem conhece o Financeiro consegue adivinhar de quem são os 45 dias. Anonimizar a entrada não basta quando a **saída** tem grupos muito pequenos.', 'With two people per department, anyone who knows Finance can guess whose 45 days those are. Anonymizing the input is not enough when the **output** has very small groups.'),
    { check: { q: b('O que você entregaria à diretoria?', 'What would you deliver to management?'), a: b('O total geral e o aviso de que os grupos são pequenos demais para comparar áreas sem expor pessoas. Com mais meses de dados, dá para comparar com segurança.', 'The grand total and a note that the groups are too small to compare departments without exposing people. With more months of data, a safe comparison becomes possible.') } },
    { trap: b('Enviar a planilha completa e pedir ao Claude que a anonimize inverte a ordem: a exposição acontece no envio.', 'Uploading the full spreadsheet and asking Claude to anonymize it inverts the order: exposure happens at upload.') },
  ] },

  { title: b('Exercício 5 · Redesenhar um fluxo do seu trabalho', 'Exercise 5 · Redesign a workflow from your job'), blocks: [
    p('**Situação:** você vai escolher um processo real (sem dados reais) e decidir o que fica com a IA, o que é revisado e o que continua com pessoas.', '**Situation:** you will choose a real process (with no real data) and decide what goes to AI, what is reviewed and what stays with people.'),
    h('1. Liste as etapas', '1. List the steps'),
    p('Escolha algo que você faz toda semana e tenha de 5 a 8 etapas. Para cada uma, preencha:', 'Choose something you do every week with 5 to 8 steps. For each one, fill in:'),
    { table: [[b('Etapa', 'Step'), b('Dá para desfazer?', 'Can it be undone?'), b('Gravidade do erro', 'Seriousness of an error'), b('Exige empatia ou julgamento?', 'Needs empathy or judgment?'), b('Quem responde?', 'Who is accountable?')], [b('Ler pedidos', 'Read requests'), b('sim', 'yes'), b('baixa', 'low'), b('não', 'no'), b('analista', 'analyst')], [b('Negar um pedido', 'Refuse a request'), b('difícil', 'hard'), b('alta', 'high'), b('sim', 'yes'), b('gerência', 'manager')]] },
    h('2. Decida sozinho primeiro', '2. Decide on your own first'),
    p('Marque cada etapa: **IA**, **IA com revisão** ou **pessoa**. Escreva o motivo em uma frase.', 'Mark each step: **AI**, **AI with review** or **person**. Write the reason in one sentence.'),
    h('3. Peça uma crítica, não aprovação', '3. Ask for criticism, not approval'),
    code(b('Prompt', 'Prompt'), b('Esta é a minha proposta de divisão de um processo entre IA e pessoas. [cole a tabela]\nNão diga se ficou bom. Aponte:\n1. a etapa em que delegar é mais arriscado, e por quê;\n2. uma etapa em que estou sendo cauteloso demais;\n3. o que aconteceria se a IA errasse sem ninguém notar por um mês.', 'This is my proposal for splitting a process between AI and people. [paste the table]\nDo not tell me whether it is good. Point out:\n1. the step where delegating is riskiest, and why;\n2. one step where I am being too cautious;\n3. what would happen if AI made a mistake and nobody noticed for a month.')),
    p('Aceite ou recuse cada crítica **com um motivo**. Quem decide é você.', 'Accept or reject each criticism **with a reason**. The decision is yours.'),
    h('4. Explique a quem não usa IA', '4. Explain it to someone who does not use AI'),
    p('Escreva cinco frases para uma pessoa afetada pelo processo: o que muda, o que o Claude faz, onde ele pode errar, quem decide e como contestar.', 'Write five sentences for someone affected by the process: what changes, what Claude does, where it may go wrong, who decides and how to contest.'),
    h('5. Feche o registro', '5. Close the record'),
    list(b('Classe do uso: adequado, com salvaguardas ou inadequado.', 'Class of use: appropriate, with safeguards or inappropriate.'), b('Salvaguardas e quem as executa.', 'Safeguards and who carries them out.'), b('Data para rever a decisão.', 'Date to review the decision.')),
    { check: { q: b('Alguma etapa ficou como "IA" só porque é chata?', 'Did any step end up as "AI" just because it is boring?'), a: b('Volte a ela e teste os quatro critérios: reversível, baixo risco, sem empatia e fácil de conferir. Se falhar em um, mude para "com revisão" ou "pessoa".', 'Go back to it and test the four criteria: reversible, low risk, no empathy needed and easy to check. If it fails one, change it to "with review" or "person".') } },
  ] },

  { title: b('Algo não funcionou?', 'Something did not work?'), blocks: [
    { table: [[b('Sintoma', 'Symptom'), b('O que tentar', 'What to try')],
      [b('Não acho Projects ou Skills', 'I cannot find Projects or Skills'), b('Confira o seu plano e as configurações. Em conta de empresa, o recurso pode estar desligado por quem administra.', 'Check your plan and settings. In a company account, an administrator may have turned the feature off.')],
      [b('A Skill não é acionada', 'The Skill is not triggered'), b('Deixe mais claro o "quando usar" e cite a Skill pelo nome no pedido.', 'Make "when to use it" clearer and mention the Skill by name in the request.')],
      [b('O Project responde com a regra antiga', 'The Project answers with the old rule'), b('Teste em uma conversa nova e veja se o arquivo antigo foi mesmo retirado.', 'Test in a new chat and check that the old file was really removed.')],
      [b('Aviso de limite de uso', 'Usage limit warning'), b('Espere o período renovar ou use um modelo mais leve. Os exercícios podem ser feitos em dias diferentes.', 'Wait for the period to renew or use a lighter model. The exercises can be done on different days.')],
      [b('Meu resultado saiu diferente', 'My result came out different'), b('É esperado. Compare com o critério do exercício, não com um texto exato.', 'That is expected. Compare it with the exercise\'s criterion, not with an exact text.')]] },
  ] },
];
