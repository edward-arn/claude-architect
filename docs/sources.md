# Fontes consultadas

Consulta em 2026-12-03. As páginas web foram lidas por um leitor automático que devolve resumos; os fatos vêm desses resumos, não de uma leitura manual linha a linha. Nenhum brain dump, questão vazada ou simulado pago foi usado.

## Oficiais

| Fonte | Usada para |
|---|---|
| [CCAR-F Exam Guide v1.0, julho/2026 (PDF)](https://everpath-course-content.s3-accelerate.amazonaws.com/instructor%2F6nizmqk8tpzpfjvt6qmmav7rh%2Fpublic%2F1783542750%2FClaude+Certified+Architect+%E2%80%93+Foundations+Exam+Guide.pdf) | Domínios, pesos, cenários, task statements, formato, nota de corte, escopo. **Ver ressalva abaixo.** |
| platform.claude.com: [stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons), [tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls), [define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools), [strict tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use), [structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), [batch](https://platform.claude.com/docs/en/build-with-claude/batch-processing), [prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), [hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations), [context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows), [context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing), [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), [rate limits](https://platform.claude.com/docs/en/api/rate-limits) | API, tool use, structured outputs, batch, contexto |
| code.claude.com Agent SDK: [loop](https://code.claude.com/docs/en/agent-sdk/agent-loop), [subagents](https://code.claude.com/docs/en/agent-sdk/subagents), [permissions](https://code.claude.com/docs/en/agent-sdk/permissions), [hooks](https://code.claude.com/docs/en/agent-sdk/hooks), [sessions](https://code.claude.com/docs/en/agent-sdk/sessions), [custom tools](https://code.claude.com/docs/en/agent-sdk/custom-tools) | Domínio 1 e erros de ferramentas |
| code.claude.com Claude Code: [memory](https://code.claude.com/docs/en/memory), [skills](https://code.claude.com/docs/en/skills), [permission modes](https://code.claude.com/docs/en/permission-modes), [best practices](https://code.claude.com/docs/en/best-practices), [headless](https://code.claude.com/docs/en/headless), [CLI](https://code.claude.com/docs/en/cli-reference), [subagents](https://code.claude.com/docs/en/sub-agents), [MCP](https://code.claude.com/docs/en/mcp), [hooks](https://code.claude.com/docs/en/hooks), [tools](https://code.claude.com/docs/en/tools-reference), [sessions](https://code.claude.com/docs/en/sessions), [context window](https://code.claude.com/docs/en/context-window), [GitHub Actions](https://code.claude.com/docs/en/github-actions) | Domínios 2, 3 e 5 |
| MCP spec: [tools](https://modelcontextprotocol.io/specification/latest/server/tools), [resources](https://modelcontextprotocol.io/specification/latest/server/resources), [prompts](https://modelcontextprotocol.io/specification/latest/server/prompts), [transports](https://modelcontextprotocol.io/specification/latest/basic/transports) | `isError`, resources vs tools |
| Anthropic Engineering: [effective agents](https://www.anthropic.com/engineering/building-effective-agents), [multi-agent research](https://www.anthropic.com/engineering/multi-agent-research-system), [context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), [writing tools](https://www.anthropic.com/engineering/writing-tools-for-agents), [long-running harnesses](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) | Princípios de arquitetura |

### Ressalva sobre o exam guide

As páginas oficiais da Anthropic Partner Academy (skilljar) recusaram o acesso automático (HTTP 403). O PDF foi encontrado por um link em um artigo de terceiros e está num bucket de conteúdo de cursos (`everpath-course-content`), **não** em um domínio da Anthropic. O conteúdo é detalhado e coerente com a documentação, mas **a autenticidade não foi confirmada**. Compare com o guia baixado da sua conta na Partner Academy.

## Comunitárias (só tópicos recorrentes e pegadinhas)

| Fonte | Usada para |
|---|---|
| [Udacity](https://www.udacity.com/blog/the-claude-certified-architect-exam-explained-by-someone-who-passed-it/) | Recorrência de temas |
| [dev.to (Suraj Khaitan)](https://dev.to/suraj_khaitan_f893c243958/i-passed-the-claude-certified-architect-foundations-cca-f-exam-my-journey-lessons-and-98j) | Recorrência de temas |
| [Educative](https://www.educative.io/blog/claude-certified-architect-certification-guide) | Recorrência de temas |
| [dev.to (poorna_reddy)](https://dev.to/poorna_reddy/claude-certified-architect-foundations-ccar-f-exam-domains-weights-and-scenarios-2ofm) | Localizar o PDF do guia |
| [freeCodeCamp](https://www.freecodecamp.org/news/claude-certified-architect-foundations-prep-for-anthropic-s-new-certification-exam/), [moisesprat](https://claude-cert-arch-guide.moisesprat.dev/) | Conferência cruzada |

Não foi possível ler: Devoteam, LevelUp e Medium (403), Pluralsight e Tutorials Dojo (404).
