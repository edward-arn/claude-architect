# Fontes consultadas

Consulta em 2026-12-03. As páginas web foram lidas por um leitor automático que devolve resumos; os fatos vêm desses resumos, não de uma leitura manual linha a linha. Nenhum brain dump, questão vazada ou simulado pago foi usado.

Os itens do Associate e a v1.1 do Architect foram consultados em 2026-12-16.

## Architect (CCAR-F): oficiais

| Fonte | Usada para |
|---|---|
| [CCAR-F Exam Guide v1.0, julho/2026 (PDF)](https://everpath-course-content.s3-accelerate.amazonaws.com/instructor%2F6nizmqk8tpzpfjvt6qmmav7rh%2Fpublic%2F1783542750%2FClaude+Certified+Architect+%E2%80%93+Foundations+Exam+Guide.pdf) | Domínios, pesos, cenários, task statements, formato, nota de corte, escopo. **Ver ressalva abaixo.** |
| platform.claude.com: [stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons), [tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls), [define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools), [strict tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use), [structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), [batch](https://platform.claude.com/docs/en/build-with-claude/batch-processing), [prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), [hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations), [context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows), [context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing), [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), [rate limits](https://platform.claude.com/docs/en/api/rate-limits) | API, tool use, structured outputs, batch, contexto |
| code.claude.com Agent SDK: [loop](https://code.claude.com/docs/en/agent-sdk/agent-loop), [subagents](https://code.claude.com/docs/en/agent-sdk/subagents), [permissions](https://code.claude.com/docs/en/agent-sdk/permissions), [hooks](https://code.claude.com/docs/en/agent-sdk/hooks), [sessions](https://code.claude.com/docs/en/agent-sdk/sessions), [custom tools](https://code.claude.com/docs/en/agent-sdk/custom-tools) | Domínio 1 e erros de ferramentas |
| code.claude.com Claude Code: [memory](https://code.claude.com/docs/en/memory), [skills](https://code.claude.com/docs/en/skills), [permission modes](https://code.claude.com/docs/en/permission-modes), [best practices](https://code.claude.com/docs/en/best-practices), [headless](https://code.claude.com/docs/en/headless), [CLI](https://code.claude.com/docs/en/cli-reference), [subagents](https://code.claude.com/docs/en/sub-agents), [MCP](https://code.claude.com/docs/en/mcp), [hooks](https://code.claude.com/docs/en/hooks), [tools](https://code.claude.com/docs/en/tools-reference), [sessions](https://code.claude.com/docs/en/sessions), [context window](https://code.claude.com/docs/en/context-window), [GitHub Actions](https://code.claude.com/docs/en/github-actions) | Domínios 2, 3 e 5 |
| MCP spec: [tools](https://modelcontextprotocol.io/specification/latest/server/tools), [resources](https://modelcontextprotocol.io/specification/latest/server/resources), [prompts](https://modelcontextprotocol.io/specification/latest/server/prompts), [transports](https://modelcontextprotocol.io/specification/latest/basic/transports) | `isError`, resources vs tools |
| Anthropic Engineering: [effective agents](https://www.anthropic.com/engineering/building-effective-agents), [multi-agent research](https://www.anthropic.com/engineering/multi-agent-research-system), [context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), [writing tools](https://www.anthropic.com/engineering/writing-tools-for-agents), [long-running harnesses](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) | Princípios de arquitetura |
| CCAR-F Exam Guide v1.1, novembro/2026, lido em uma cópia no GitHub | Comparação com a v1.0: domínios, pesos, cenários e exemplos iguais; mudou a logística |

### Ressalva sobre o exam guide

As páginas oficiais da Anthropic Partner Academy (skilljar) recusaram o acesso automático (HTTP 403). O PDF foi encontrado por um link em um artigo de terceiros e está num bucket de conteúdo de cursos (`everpath-course-content`), **não** em um domínio da Anthropic. O conteúdo é detalhado e coerente com a documentação, mas **a autenticidade não foi confirmada**. Compare com o guia baixado da sua conta na Partner Academy.

## Architect (CCAR-F): comunitárias (só tópicos recorrentes e pegadinhas)

| Fonte | Usada para |
|---|---|
| [Udacity](https://www.udacity.com/blog/the-claude-certified-architect-exam-explained-by-someone-who-passed-it/) | Recorrência de temas |
| [dev.to (Suraj Khaitan)](https://dev.to/suraj_khaitan_f893c243958/i-passed-the-claude-certified-architect-foundations-cca-f-exam-my-journey-lessons-and-98j) | Recorrência de temas |
| [Educative](https://www.educative.io/blog/claude-certified-architect-certification-guide) | Recorrência de temas |
| [dev.to (poorna_reddy)](https://dev.to/poorna_reddy/claude-certified-architect-foundations-ccar-f-exam-domains-weights-and-scenarios-2ofm) | Localizar o PDF do guia |
| [freeCodeCamp](https://www.freecodecamp.org/news/claude-certified-architect-foundations-prep-for-anthropic-s-new-certification-exam/), [moisesprat](https://claude-cert-arch-guide.moisesprat.dev/) | Conferência cruzada |

Não foi possível ler: Devoteam, LevelUp e Medium (403), Pluralsight e Tutorials Dojo (404).

## Associate (CCAO-F): oficiais

| Fonte | Usada para |
|---|---|
| [CCAO-F Exam Guide v1.1, em vigor desde 7/12/2026 (PDF)](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf) | Domínios, pesos, habilidades, formato, nota de corte |
| Cursos: [AI Fluency](https://academy.claude.com/courses/ai-fluency-framework-foundations), [AI Capabilities and Limitations](https://academy.claude.com/courses/ai-capabilities-and-limitations) | Delegação, avaliação, diligência, limites dos modelos |
| support.claude.com: [Projects](https://support.claude.com/en/articles/9517075-what-are-projects), [conectores](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities), [Skills](https://support.claude.com/en/articles/12512176-what-are-skills), [memória e busca](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context), [Pesquisa](https://support.claude.com/en/articles/11088861-use-research-on-claude), [arquivos](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude), [limites](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work), [conversa incógnita](https://support.claude.com/en/articles/12260368-use-incognito-chats), [modelo e esforço](https://support.claude.com/en/articles/8664678-change-the-model-effort-and-thinking-settings), [respostas incorretas](https://support.claude.com/en/articles/8525154-claude-is-providing-incorrect-or-misleading-responses-what-s-going-on) | Recursos do claude.ai |
| [Política de uso](https://www.anthropic.com/legal/aup), [uso de dados em treinamento](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training) | Uso responsável e proteção de dados |
| platform.claude.com: [prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), [hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations), [modelos](https://platform.claude.com/docs/en/models/overview) | Prompts, verificação, escolha de modelo |

Existem dois documentos "v1.1": o de novembro ainda traz 7 domínios e 60 itens; o de dezembro, usado aqui, traz 6 domínios e 70 itens. Confira a data do seu.

## Associate (CCAO-F): comunitárias (só tópicos recorrentes)

Quase todas descrevem a versão anterior da prova.

[Serverworks](https://blog.serverworks.co.jp/claude/ccao-f-exam), [CertSafari](https://www.certsafari.com/exam-experiences/anthropic/claude-certified-associate-foundations), [zawato](https://zawato.jp/qualification/2783/), [Unicrew](https://unicrew.com/blog/claude-certification-associate-exam/), [AWS Builder](https://builder.aws.com/content/3LyC8kD1TF0LGH7vvgem76INTQT/i-passed-the-4-claude-certifications-in-2-weekends-heres-what-id-build-if-i-did-it-again), [Qiita/Ryuki](https://qiita.com/Ryuki4648/items/4388840adcd116e3f13f), [Qiita/kanoshin](https://qiita.com/kanoshin/items/3c1802a666e69ad8d59b), [NRI](https://atlaxblogs.nri.co.jp/entry/20261130), [note/forestwaterfall](https://note.com/forestwaterfall/n/n36116bb0462a), [note/chasoso](https://note.com/_chasoso/n/n9e88a05d14fa), [Zenn/ell](https://zenn.dev/ell/articles/9b0ecc6017dd93).
