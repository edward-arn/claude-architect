import { b, type Both, type DraftBlock } from './text.ts';

type DraftSection = { title: Both; blocks: DraftBlock[] };

export const names: Both[] = [
  b('Tarefas e prompts', 'Tasks and prompting'), b('Avaliação e qualidade', 'Evaluation and quality'), b('Recurso, modelo e contexto', 'Feature, model and context'),
  b('Fluxos de trabalho', 'Workflows'), b('Configuração e conhecimento', 'Configuration and knowledge'), b('Uso responsável e dados', 'Responsible use and data'),
];

// Logistics from the official exam guide v1.1, effective December 7, 2026.
export const overview: DraftSection[] = [
  { title: b('A prova em uma página', 'The exam on one page'), blocks: [
    { table: [[b('Item', 'Item'), b('Detalhe', 'Detail')], [b('Código', 'Code'), 'CCAO-F'],
      [b('Questões', 'Questions'), b('70: 60 valem nota e 10 são experimentais, sem identificação', '70: 60 are scored and 10 are unscored, not identified')],
      [b('Tempo', 'Time'), b('120 minutos (cerca de 1min40 por questão)', '120 minutes (about 1min40 per question)')],
      [b('Aprovação', 'Passing'), b('720 em uma escala de 100 a 1000', '720 on a scale of 100 to 1000')],
      [b('Cenários', 'Scenarios'), b('Não há lista oficial: cada questão traz a própria situação', 'There is no official list: each question brings its own situation')],
      [b('Idiomas', 'Languages'), b('Inglês e japonês', 'English and Japanese')],
      [b('Taxa', 'Fee'), 'US$ 99'],
      [b('Validade', 'Validity'), b('12 meses, com renovação gratuita no prazo', '12 months, with free on-time renewal')],
      [b('Entrega', 'Delivery'), b('Pearson VUE: online (OnVUE) ou em centro de testes', 'Pearson VUE: online (OnVUE) or at a test center')],
      [b('Nova tentativa', 'Retake'), b('Espera de 14, 30 e 90 dias; até 4 tentativas em 12 meses', 'Waits of 14, 30 and 90 days; up to 4 attempts in 12 months')],
      [b('Cancelar ou remarcar', 'Cancel or reschedule'), b('Até 1 hora antes (online) ou 48 horas antes (centro)', 'Up to 1 hour before (online) or 48 hours before (center)')]] },
    { note: b('Dados do guia oficial v1.1, em vigor desde 7 de dezembro de 2026. A prova mudou nessa data: materiais e relatos anteriores usam outra divisão de domínios. A inscrição é para pessoas de organizações da rede de parceiros, com e-mail corporativo; confirme as condições na sua conta.', 'From the official guide v1.1, in force since December 7, 2026. The exam changed on that date: earlier materials and reports use other domains. Registration is for people at partner-network organizations, with a corporate email; confirm the conditions in your account.') },
    { tip: b('A prova é em inglês. Estude os conceitos em português e faça os simulados com o app em **EN** nas últimas semanas.', 'The exam is in English or Japanese. If you study in another language, take the practice tests in **EN** in the final weeks.') },
  ] },
  { title: b('Os 4Ds: o mapa mental da prova', 'The 4Ds: the exam\'s mental map'), blocks: [
    { p: b('O guia se apoia na estrutura de fluência em IA usada nos cursos da Anthropic. Ela ajuda a localizar o que a questão está perguntando.', 'The guide builds on the AI fluency framework used in Anthropic\'s courses. It helps you locate what a question is asking.') },
    { table: [[b('D', 'D'), b('Pergunta', 'Question'), b('Domínios', 'Domains')],
      [b('Delegação (Delegation)', 'Delegation'), b('O que fica com a IA e o que fica com pessoas?', 'What goes to AI and what stays with people?'), 'D3, D4'],
      [b('Descrição (Description)', 'Description'), b('O pedido diz o que é preciso?', 'Does the request say what is needed?'), 'D1, D5'],
      [b('Discernimento (Discernment)', 'Discernment'), b('O resultado está certo e serve?', 'Is the result right and fit for use?'), 'D2'],
      [b('Diligência (Diligence)', 'Diligence'), b('É responsável, seguro e transparente?', 'Is it responsible, safe and transparent?'), 'D6']] },
  ] },
  { title: b('Como responder: 8 regras de ouro', 'How to answer: 8 golden rules'), blocks: [
    { list: [
      b('Leia **a última frase primeiro**: "primeiro passo", "mais adequado" e "causa" pedem respostas diferentes.', 'Read **the last sentence first**: "first step", "most appropriate" and "cause" call for different answers.'),
      b('**Corrija a causa**, não o sintoma. Se a fonte está velha, trocar de modelo não ajuda.', '**Fix the cause**, not the symptom. If the source is old, switching models does not help.'),
      b('**Verificação vem de fora**: pedir ao Claude que confira a si mesmo quase nunca é a melhor opção.', '**Verification comes from outside**: asking Claude to check itself is almost never the best option.'),
      b('**Antes do envio**: dados pessoais saem antes, não depois.', '**Before the upload**: personal data is removed before, not after.'),
      b('**Risco proporcional**: nem proibir tudo, nem liberar tudo.', '**Proportional risk**: neither ban everything nor allow everything.'),
      b('**Irreversível ou sensível** fica com uma pessoa.', '**Irreversible or sensitive** stays with a person.'),
      b('**O recurso mais simples** que resolve vence o mais sofisticado.', '**The simplest feature** that works beats the most sophisticated.'),
      b('Duas opções parecem certas? Fique com a que age **mais cedo** e trata **mais do problema**.', 'Two options look right? Keep the one that acts **earlier** and treats **more of the problem**.')] },
  ] },
  { title: b('Plano de estudo sugerido', 'Suggested study plan'), blocks: [
    { flow: [b('Visão geral e os 4Ds', 'Overview and the 4Ds'), b('Domínio 2 (20%): o maior peso', 'Domain 2 (20%): the heaviest'), b('Domínios 1 e 3: a base do uso diário', 'Domains 1 and 3: the base of everyday use'), b('Domínios 5 e 4: configurar e desenhar fluxos', 'Domains 5 and 4: configuring and designing workflows'), b('Domínio 6 (17%): dados e responsabilidade', 'Domain 6 (17%): data and responsibility'), b('Os 5 exercícios do Laboratório', 'The 5 Lab exercises'), b('Simulados por domínio e revisão de erros', 'Practice by domain and mistake review'), b('Duas provas completas, cronometradas', 'Two full timed exams')], title: b('Uma ordem possível', 'One possible order') },
    { tip: b('Cursos oficiais e gratuitos que cobrem boa parte do conteúdo: **Claude 101** (2h30), **AI Fluency: Framework & Foundations** (4h), **AI Capabilities and Limitations** (3h30) e **Introduction to Claude Cowork** (2h30), em academy.claude.com.', 'Free official courses that cover much of the content: **Claude 101** (2.5h), **AI Fluency: Framework & Foundations** (4h), **AI Capabilities and Limitations** (3.5h) and **Introduction to Claude Cowork** (2.5h), at academy.claude.com.') },
  ] },
  { title: b('O que NÃO cai', 'What is NOT on the exam'), blocks: [
    { list: [b('Preços, tamanhos de contexto e limites de uso decorados', 'Memorized prices, context sizes and usage limits'), b('Programação, API, SDK e Claude Code (isso é da CCAR-F)', 'Programming, API, SDK and Claude Code (that belongs to CCAR-F)'), b('Como os modelos são treinados por dentro', 'How models are trained internally')] },
    { note: b('O guia diz que a prova não mede memorização de preços, contexto e limites. Os outros itens são leitura minha do escopo: eles não aparecem entre as 21 habilidades listadas.', 'The guide states that the exam does not measure memorized prices, context sizes or limits. The other items are my reading of the scope: they do not appear among the 21 listed skills.') },
  ] },
];

export const glossary: [Both, Both][] = [
  [b('4Ds', '4Ds'), b('Delegação, Descrição, Discernimento e Diligência: estrutura de fluência em IA.', 'Delegation, Description, Discernment and Diligence: an AI fluency framework.')],
  [b('Alucinação', 'Hallucination'), b('Informação falsa apresentada com tom de certeza.', 'False information presented with confidence.')],
  [b('Anonimização', 'Anonymization'), b('Retirar o que identifica uma pessoa, inclusive de forma indireta.', 'Removing whatever identifies a person, including indirectly.')],
  [b('Artefato', 'Artifact'), b('Conteúdo criado em um painel próprio, para editar, usar ou compartilhar. Privado até você compartilhar.', 'Content created in its own panel to edit, use or share. Private until you share it.')],
  [b('Bajulação (sycophancy)', 'Sycophancy'), b('Tendência do modelo a concordar com quem pergunta.', 'A model\'s tendency to agree with whoever asks.')],
  [b('Base de conhecimento', 'Knowledge base'), b('Arquivos de um Project que o Claude consulta em todas as conversas dele.', 'A Project\'s files, which Claude consults in all of its chats.')],
  [b('Camada', 'Layer'), b('Parte da configuração: instruções, conhecimento, Skill, memória ou conector.', 'Part of the configuration: instructions, knowledge, Skill, memory or connector.')],
  [b('Conector', 'Connector'), b('Ligação com outro sistema (Drive, Gmail), com as permissões de quem usa.', 'Link to another system (Drive, Gmail), with the user\'s permissions.')],
  [b('Contexto', 'Context'), b('Tudo o que o modelo enxerga na conversa atual.', 'Everything the model sees in the current chat.')],
  [b('Conversa incógnita', 'Incognito chat'), b('Fica fora do histórico e da memória. Não é anonimização.', 'Stays out of history and memory. It is not anonymization.')],
  [b('Cowork', 'Cowork'), b('Modo de trabalho em que o Claude executa tarefas com arquivos; hoje unificado à conversa.', 'Way of working in which Claude carries out tasks with files; now unified with chat.')],
  [b('Delegação excessiva', 'Over-delegation'), b('Deixar com a IA o que exige julgamento, empatia ou responsabilidade humana.', 'Leaving to AI what requires human judgment, empathy or accountability.')],
  [b('Escalonamento', 'Escalation'), b('Passar a questão a quem tem competência ou autoridade para decidir.', 'Passing the matter to someone with the competence or authority to decide.')],
  [b('Instruções persistentes', 'Persistent instructions'), b('Regras que valem para toda conversa da conta ou do Project.', 'Rules that apply to every chat in the account or Project.')],
  [b('Limite de tamanho', 'Length limit'), b('Quanto conteúdo cabe em uma conversa.', 'How much content fits in one chat.')],
  [b('Limite de uso', 'Usage limit'), b('Quanto o seu plano permite consumir em um período.', 'How much your plan lets you consume in a period.')],
  [b('Memória', 'Memory'), b('O que o Claude leva de uma conversa para outra. Pode ser vista, corrigida e apagada.', 'What Claude carries from one chat to another. It can be viewed, corrected and deleted.')],
  [b('Minimização', 'Minimization'), b('Enviar só os dados de que a tarefa precisa.', 'Sending just the data the task needs.')],
  [b('Nível de esforço', 'Effort level'), b('Quanto o modelo pensa antes de responder.', 'How hard the model thinks before answering.')],
  [b('Pesquisa (Research)', 'Research'), b('Investigação em várias fontes, com relatório e citações.', 'Investigation across many sources, with a report and citations.')],
  [b('Política de Uso', 'Usage Policy'), b('Regras da Anthropic sobre usos permitidos e proibidos.', 'Anthropic\'s rules on allowed and prohibited uses.')],
  [b('Project', 'Project'), b('Espaço com instruções, arquivos e memória próprios.', 'Space with its own instructions, files and memory.')],
  [b('Salvaguarda', 'Safeguard'), b('Controle que torna aceitável um uso com risco: revisão, critério, aviso.', 'Control that makes a risky use acceptable: review, criteria, disclosure.')],
  [b('Skill', 'Skill'), b('Pasta com um procedimento que o Claude usa quando é relevante.', 'Folder with a procedure that Claude uses when relevant.')],
];

export const tips: { note: Both; items: { title: Both; text: Both; sources: string[] }[]; links: [string, string][] } = {
  note: b('Relatos públicos de quem fez a prova. Quase todos são da **versão anterior** a 7 de dezembro de 2026, então servem para ritmo e preparo, não para saber o que cai. Ninguém pode revelar questões: há acordo de confidencialidade.',
    'Public reports by people who took the exam. Nearly all refer to the version **before** December 7, 2026, so they are useful for pace and preparation, not for what is on it. Nobody may disclose questions: there is a confidentiality agreement.'),
  items: [
    { title: b('O tempo é curto para ler devagar demais', 'Time is tight for slow reading'), text: b('São 70 questões em 120 minutos, cerca de 1min40 por questão. Os relatos falam em marcar as difíceis e voltar depois, em vez de travar.', 'There are 70 questions in 120 minutes, about 1min40 each. Reports mention flagging the hard ones and coming back, instead of getting stuck.'), sources: ['Zenn/ell', 'note/chasoso', 'Qiita/kanoshin'] },
    { title: b('A palavra do enunciado decide', 'The wording of the question decides'), text: b('"First", "most appropriate" e "best fits" mudam a resposta. Várias opções funcionam; só uma responde ao que foi perguntado. Ler depressa é citado como a causa mais comum de erro.', '"First", "most appropriate" and "best fits" change the answer. Several options work; just one answers what was asked. Reading too fast is cited as the most common cause of mistakes.'), sources: ['Serverworks', 'Qiita/Ryuki', 'zawato'] },
    { title: b('Use o Claude de verdade antes da prova', 'Really use Claude before the exam'), text: b('Quem já montou Projects, Skills e conectores reconhece a situação descrita. O Laboratório deste app foi feito para isso.', 'People who have built Projects, Skills and connectors recognize the situation described. This app\'s Lab was made for that.'), sources: ['Serverworks', 'NRI', 'Unicrew'] },
    { title: b('O guia oficial é o roteiro', 'The official guide is the roadmap'), text: b('Leia as 21 habilidades e pergunte, em cada uma: "eu saberia decidir isso no trabalho?". Onde a resposta for não, estude primeiro.', 'Read the 21 skills and ask about each one: "could I decide this at work?" Study first where the answer is no.'), sources: ['Zenn/shino_i', 'Qiita/yasuda', 'AWS Builder'] },
    { title: b('Anote por que cada opção errada está errada', 'Write down why each wrong option is wrong'), text: b('É mais útil que repetir simulados até decorar. As explicações por alternativa deste app servem para isso.', 'It is more useful than repeating practice tests until you memorize them. This app\'s per-option explanations are there for that.'), sources: ['Qiita/kanoshin', 'note/forestwaterfall'] },
    { title: b('Confira a data do material', 'Check the date of the material'), text: b('Antes de 7 de dezembro de 2026, a prova tinha outra divisão de domínios. Um material antigo pode dar pesos errados e deixar de fora temas novos.', 'Before December 7, 2026, the exam had a different set of domains. Old material may give wrong weights and leave out new topics.'), sources: ['guia v1.1'] },
    { title: b('Curso em vídeo de terceiros', 'Third-party video course'), text: b('Há um guia em vídeo, em inglês, de 31 minutos, que diz seguir a versão 1.1: "CCAO-F Complete Study Guide" (Program Strategy HQ). Não é oficial; use como revisão.', 'There is a 31-minute video guide that claims to follow version 1.1: "CCAO-F Complete Study Guide" (Program Strategy HQ). It is not official; use it as a review.'), sources: ['YouTube'] },
  ],
  links: [
    ['Serverworks', 'https://blog.serverworks.co.jp/claude/ccao-f-exam'], ['zawato', 'https://zawato.jp/qualification/2783/'],
    ['Zenn/ell', 'https://zenn.dev/ell/articles/9b0ecc6017dd93'], ['Zenn/shino_i', 'https://zenn.dev/shino_i/articles/8f4611bd8dc008'],
    ['Qiita/Ryuki', 'https://qiita.com/Ryuki4648/items/4388840adcd116e3f13f'], ['Qiita/yasuda', 'https://qiita.com/yasuda_nextscape/items/91c18165b84e44d6266c'], ['Qiita/kanoshin', 'https://qiita.com/kanoshin/items/3c1802a666e69ad8d59b'],
    ['NRI', 'https://atlaxblogs.nri.co.jp/entry/20261130'], ['note/chasoso', 'https://note.com/_chasoso/n/n9e88a05d14fa'], ['note/forestwaterfall', 'https://note.com/forestwaterfall/n/n36116bb0462a?hl=en'],
    ['AWS Builder', 'https://builder.aws.com/content/3LyC8kD1TF0LGH7vvgem76INTQT/i-passed-the-4-claude-certifications-in-2-weekends-heres-what-id-build-if-i-did-it-again'], ['Unicrew', 'https://unicrew.com/blog/claude-certification-associate-exam/'],
    ['YouTube · CCAO-F Complete Study Guide', 'https://www.youtube.com/watch?v=cSmCs_thbLk'],
  ],
};
