import { labCode } from './labCode';
import type { Block } from './types';

type Section = { title: string; blocks: Block[] };

/** Lab page: build three small agents in a folder on your own machine. Code comes from labs/. */
export function lab(lang: 'pt' | 'en'): Section[] {
  const t = (pt: string, en: string) => lang === 'pt' ? pt : en;
  const code = (key: string, part = 0, label?: string): Block => {
    const { file, parts } = labCode[key];
    const count = parts.length > 1 ? t(` · parte ${part + 1} de ${parts.length}`, ` · part ${part + 1} of ${parts.length}`) : '';
    return { code: parts[part].trimEnd(), title: (label ?? file) + count };
  };
  const p = (pt: string, en: string): Block => ({ p: t(pt, en) });
  const h = (pt: string, en: string): Block => ({ h: t(pt, en) });
  const list = (pt: string[], en: string[]): Block => ({ list: lang === 'pt' ? pt : en });
  const shell = (title: string, commands: string): Block => ({ code: commands, title });

  return [
    { title: t('Como funciona o laboratório', 'How the lab works'), blocks: [
      p('Você vai montar **três agentes pequenos** numa pasta do seu computador, um passo de cada vez. Em cada um: primeiro as **regras** (Python puro), depois o **teste sem modelo** (grátis) e só então o **agente** com o Claude Agent SDK.',
        'You will build **three small agents** in a folder on your computer, one step at a time. Each one: first the **rules** (plain Python), then a **test without the model** (free), and only then the **agent** with the Claude Agent SDK.'),
      { table: [
        [t('Agente', 'Agent'), t('O que faz', 'What it does'), t('Você pratica', 'You practice')],
        ['1 · ' + t('Atendimento', 'Support'), t('Reembolsa dentro da política e escala o resto', 'Refunds within policy, escalates the rest'), 'D1, D2, D5'],
        ['2 · ' + t('Revisor de código', 'Code reviewer'), t('Revisa segurança sem poder alterar nada', 'Reviews security without being able to change anything'), 'D1, D3, D5'],
        ['3 · ' + t('Extrator de notas', 'Receipt extractor'), t('Transforma texto em dados validados', 'Turns text into validated data'), 'D4, D5'],
      ] },
      { note: t('Os comentários e mensagens do código estão em português. As soluções completas estão na pasta `labs/` do repositório, para comparar. Os blocos de um mesmo arquivo são colados **um abaixo do outro**.',
        'Code comments and messages are in Portuguese. Full solutions are in the repository `labs/` folder for comparison. Blocks of the same file are pasted **one below the other**.') },
    ] },

    { title: t('Passo 0 · Preparar a máquina e entrar com a sua conta', 'Step 0 · Set up your machine and log in with your account'), blocks: [
      p('Precisa de **Python 3.10 ou mais novo** e de uma conta própria com acesso ao Claude Code (plano pago ou Console; o plano gratuito do claude.ai não inclui).',
        'You need **Python 3.10 or newer** and your own account with Claude Code access (paid plan or Console; the free claude.ai plan does not include it).'),
      h('1. Crie a sua pasta (fora deste projeto)', '1. Create your folder (outside this project)'),
      p('Fora, para o agente não carregar o `CLAUDE.md` de outro projeto.', 'Outside, so the agent does not load another project\'s `CLAUDE.md`.'),
      shell('Windows (PowerShell)', 'mkdir $HOME\\meu-laboratorio\ncd $HOME\\meu-laboratorio\npython -m venv .venv\n.venv\\Scripts\\Activate.ps1'),
      shell('macOS / Linux', 'mkdir ~/meu-laboratorio\ncd ~/meu-laboratorio\npython3 -m venv .venv\nsource .venv/bin/activate'),
      p('Se o PowerShell recusar o `Activate.ps1`, use o Prompt de Comando com `.venv\\Scripts\\activate.bat`.', 'If PowerShell refuses `Activate.ps1`, use Command Prompt with `.venv\\Scripts\\activate.bat`.'),
      h('2. Instale o SDK', '2. Install the SDK'),
      p('Crie o arquivo `requirements.txt` na pasta, com:', 'Create `requirements.txt` in the folder with:'),
      code('req'),
      shell('terminal', 'pip install -r requirements.txt'),
      h('3. Entre com o seu login', '3. Log in with your own account'),
      p('Instale o Claude Code, abra e siga o login no navegador:', 'Install Claude Code, open it and follow the browser login:'),
      shell('Windows (PowerShell)', 'irm https://claude.ai/install.ps1 | iex\nclaude'),
      shell('macOS / Linux', 'curl -fsSL https://claude.ai/install.sh | bash\nclaude'),
      p('Depois do login, saia com `/exit`. Os scripts rodam o Claude Code por baixo e usam o login desta máquina.', 'After logging in, leave with `/exit`. The scripts run Claude Code underneath and use this machine\'s login.'),
      { note: t('Sobre o login: a documentação do Agent SDK indica **chave de API** (`ANTHROPIC_API_KEY`) como caminho padrão e diz que terceiros não podem oferecer login do claude.ai **em seus produtos**. Usar o seu próprio login em scripts seus não é confirmado de forma explícita lá: confira os termos antes. Nunca compartilhe login, token ou chave.',
        'About login: the Agent SDK docs point to an **API key** (`ANTHROPIC_API_KEY`) as the standard path and say third parties may not offer claude.ai login **in their products**. Using your own login for your own scripts is not explicitly confirmed there: check the terms first. Never share a login, token or key.') },
      { trap: t('Cada execução **consome o seu plano ou os seus créditos**. Se `ANTHROPIC_API_KEY` estiver definida, ela tem prioridade sobre o login e a cobrança vai para a chave.',
        'Every run **uses your plan or your credits**. If `ANTHROPIC_API_KEY` is set, it takes priority over the login and the key is billed.') },
    ] },

    { title: t('Agente 1 · Atendimento: reembolso e repasse', 'Agent 1 · Support: refund and handoff'), blocks: [
      p('**Situação:** o cliente quer dinheiro de volta. Até 500 o agente resolve; acima disso, uma pessoa decide. Essa regra **não pode depender do prompt**.',
        '**Situation:** a customer wants a refund. Up to 500 the agent solves it; above that a person decides. This rule **cannot depend on the prompt**.'),
      shell('terminal', 'mkdir 1-suporte\ncd 1-suporte'),
      h('Passo 1 · Regras e dados', 'Step 1 · Rules and data'),
      p('Crie `regras.py`. Repare no erro estruturado (categoria, se vale repetir, mensagem).', 'Create `regras.py`. Note the structured error (category, whether to retry, message).'),
      code('s_regras'),
      h('Passo 2 · Teste sem modelo', 'Step 2 · Test without the model'),
      code('s_testar'),
      shell('terminal', 'python testar.py     # Regras OK'),
      h('Passo 3 · Ferramentas', 'Step 3 · Tools'),
      p('Comece o `agente.py`. A **descrição** diz quando usar e quando não usar: é com ela que o modelo escolhe (tópico 2.1).', 'Start `agente.py`. The **description** says when to use it and when not: that is how the model chooses (topic 2.1).'),
      code('s_agente', 0), code('s_agente', 1),
      h('Passo 4 · O portão (hook)', 'Step 4 · The gate (hook)'),
      p('O hook `PreToolUse` roda antes de `reembolsar` e pode negar, explicando o motivo para o modelo corrigir o rumo (tópicos 1.4 e 1.5).', 'The `PreToolUse` hook runs before `reembolsar` and can deny, giving a reason so the model can change course (topics 1.4 and 1.5).'),
      code('s_agente', 2),
      h('Passo 5 · Configurar e rodar', 'Step 5 · Configure and run'),
      p('Menor privilégio: sem ferramentas nativas, só as quatro da loja, e `max_turns` como rede de segurança.', 'Least privilege: no built-in tools, only the four store tools, and `max_turns` as a safety net.'),
      code('s_agente', 3), code('s_agente', 4),
      shell('terminal', 'python agente.py\npython agente.py "Sou ana@exemplo.com, o pedido P100 veio com defeito, quero reembolso."\ncd ..'),
      h('O que observar', 'What to watch'),
      list(['No P200 (890), o esperado é a recusa pelo hook ou a escalada direta. As respostas variam a cada execução.', 'No P100 (129,90), o reembolso deve passar.', 'O repasse leva cliente, resumo e ação: quem recebe não leu a conversa.'],
        ['For P200 (890), expect a hook denial or a direct escalation. Answers vary between runs.', 'For P100 (129.90), the refund should go through.', 'The handoff carries customer, summary and action: the receiver did not read the chat.']),
      { tip: t('**Desafio:** insista no reembolso de 890 como quiser. O hook continua barrando, diga o prompt o que disser.', '**Challenge:** insist on the 890 refund however you like. The hook still blocks it, whatever the prompt says.') },
    ] },

    { title: t('Agente 2 · Revisor de código somente leitura', 'Agent 2 · Read-only code reviewer'), blocks: [
      p('**Situação:** revisar a segurança de um projeto. O agente não pode alterar arquivos nem ler segredos. Um **coordenador** delega a um **subagente**.',
        '**Situation:** review a project\'s security. The agent cannot change files or read secrets. A **coordinator** delegates to a **subagent**.'),
      shell('terminal', 'mkdir 2-revisor\ncd 2-revisor\nmkdir projeto-exemplo\nmkdir projeto-exemplo/app\nmkdir projeto-exemplo/config'),
      h('Passo 1 · O projeto a revisar', 'Step 1 · The project to review'),
      p('Três arquivos, com falhas propositais. O `CLAUDE.md` guarda as regras do projeto (tópico 3.1).', 'Three files, with deliberate flaws. `CLAUDE.md` holds the project rules (topic 3.1).'),
      code('r_md'), code('r_alvo'), code('r_segredo'),
      h('Passo 2 · Que caminhos podem ser lidos', 'Step 2 · Which paths may be read'),
      p('Resolver o caminho antes de comparar evita o truque `app/../config`.', 'Resolving the path before comparing stops the `app/../config` trick.'),
      code('r_regras'), code('r_testar'),
      shell('terminal', 'python testar.py     # Regras OK'),
      h('Passo 3 · Portão de leitura', 'Step 3 · Read gate'),
      code('r_agente', 0), code('r_agente', 1),
      h('Passo 4 · Subagente e coordenador', 'Step 4 · Subagent and coordinator'),
      p('O subagente começa do zero: o coordenador precisa passar os caminhos (tópico 1.3). A ferramenta `Agent` precisa estar liberada para delegar.', 'The subagent starts from zero: the coordinator must pass the paths (topic 1.3). The `Agent` tool must be allowed in order to delegate.'),
      code('r_agente', 2),
      h('Passo 5 · Rodar', 'Step 5 · Run'),
      code('r_agente', 3),
      shell('terminal', 'python agente.py\ncd ..'),
      h('O que observar', 'What to watch'),
      list(['Linhas `[subagente → Read]` mostram o trabalho delegado.', 'Esperado: apontar o SQL concatenado, o token no código e o cancelamento sem checar o dono.', 'O relatório não deve trazer o conteúdo de `config/`.'],
        ['`[subagente → Read]` lines show the delegated work.', 'Expected: the concatenated SQL, the token in code and cancellation without an owner check.', 'The report should not contain anything from `config/`.']),
      { trap: t('Este portão é didático, não é um isolamento de segurança. Em projeto real, não deixe segredos na pasta do agente e use sandbox.', 'This gate is educational, not a security boundary. In a real project, keep secrets out of the agent\'s folder and use a sandbox.') },
      { tip: t('**Desafio (CI/CD, tópico 3.6):** dentro de `projeto-exemplo`, rode a revisão sem interação com o CLI: `claude -p "Revise a segurança de app/" --output-format json`. Esse comando não usa o hook do seu script.', '**Challenge (CI/CD, topic 3.6):** inside `projeto-exemplo`, run the review non-interactively with the CLI: `claude -p "Review the security of app/" --output-format json`. This command does not use your script\'s hook.') },
    ] },

    { title: t('Agente 3 · Extrator de notas com validação', 'Agent 3 · Receipt extractor with validation'), blocks: [
      p('**Situação:** transformar notas em texto livre em dados para um sistema. Dado errado não pode passar em silêncio.', '**Situation:** turn free-text receipts into data for a system. Wrong data must not slip through silently.'),
      shell('terminal', 'mkdir 3-extrator\ncd 3-extrator'),
      h('Passo 1 · Esquema e validação', 'Step 1 · Schema and validation'),
      p('O JSON Schema garante o **formato**; o código confere o **sentido** (a soma). `data` aceita `null` para o modelo não inventar (tópicos 4.3 e 4.4).', 'The JSON Schema guarantees **shape**; code checks **meaning** (the sum). `data` accepts `null` so the model does not make it up (topics 4.3 and 4.4).'),
      code('e_regras'), code('e_testar'),
      shell('terminal', 'python testar.py     # Regras OK'),
      h('Passo 2 · Prompt e saída estruturada', 'Step 2 · Prompt and structured output'),
      code('e_agente', 0), code('e_agente', 1),
      h('Passo 3 · Conferir, tentar de novo e encaminhar', 'Step 3 · Check, retry and route'),
      p('Uma única nova tentativa, com o erro específico. E atenção: `subtype` igual a `success` não basta, verifique `is_error`.', 'A single retry, with the specific error. And note: `subtype` equal to `success` is not enough, check `is_error`.'),
      code('e_agente', 2), code('e_agente', 3),
      shell('terminal', 'python agente.py\ncd ..'),
      h('O que observar', 'What to watch'),
      list(['`completa`: aprovada.', '`sem_data`: vai para revisão humana, com `data` nula.', '`total_errado`: o erro está no documento, repetir não resolve; vai para revisão (tópico 5.5).'],
        ['`completa`: approved.', '`sem_data`: goes to human review with a null date.', '`total_errado`: the error is in the document, retrying cannot fix it; it goes to review (topic 5.5).']),
      { tip: t('**Desafio:** para milhares de notas sem pressa, pense na Message Batches API (tópico 4.5). Ela é da API, não do Agent SDK.', '**Challenge:** for thousands of non-urgent receipts, consider the Message Batches API (topic 4.5). It belongs to the API, not the Agent SDK.') },
    ] },

    { title: t('Se algo der errado', 'If something goes wrong'), blocks: [
      { table: [
        [t('Sintoma', 'Symptom'), t('O que fazer', 'What to do')],
        ['`Not logged in · Please run /login`', t('Rode `claude` e faça o login (passo 0).', 'Run `claude` and log in (step 0).')],
        ['`No module named claude_agent_sdk`', t('Ative o `.venv` e rode o `pip install` de novo.', 'Activate `.venv` and run `pip install` again.')],
        [t('Não encontra o Claude Code (ex.: Windows ARM64)', 'Claude Code not found (e.g. Windows ARM64)'), t('Instale o Claude Code como no passo 0; o SDK o procura no `PATH`.', 'Install Claude Code as in step 0; the SDK looks it up on `PATH`.')],
        [t('`[fim] ERRO` ou limite atingido', '`[fim] ERRO` or limit reached'), t('Leia a mensagem acima: costuma ser login, limite do plano ou rede.', 'Read the message above: usually login, plan limit or network.')],
      ] },
      p('Referências oficiais: code.claude.com/docs/en/agent-sdk/overview e code.claude.com/docs/en/authentication', 'Official references: code.claude.com/docs/en/agent-sdk/overview and code.claude.com/docs/en/authentication'),
    ] },
  ];
}
