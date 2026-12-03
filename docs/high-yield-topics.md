# Tópicos high-yield

> **Isto é uma estimativa de prioridade de estudo, não a frequência real da prova.** A prova é confidencial e ninguém fora da Anthropic conhece a frequência dos temas.

## Como foi calculado

`pontuação = peso do domínio × (1 + nº de relatos públicos que citam o tema + questão de exemplo no guia + exercício de preparo no guia)`

- Todos os temas abaixo são task statements do exam guide (o "1" da fórmula).
- Relatos considerados: [Udacity](https://www.udacity.com/blog/the-claude-certified-architect-exam-explained-by-someone-who-passed-it/), [dev.to](https://dev.to/suraj_khaitan_f893c243958/i-passed-the-claude-certified-architect-foundations-cca-f-exam-my-journey-lessons-and-98j), [Educative](https://www.educative.io/blog/claude-certified-architect-certification-guide). A atribuição tema → relato é um julgamento meu a partir dos resumos.
- `high` ≥ 100; `medium` ≥ 70; abaixo disso, `low`. Questões `high` recebem `high_yield: true`.

## Domínio 1: Agentic Architecture & Orchestration (27%)

| Task | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| 1.2 | Coordinator-subagent orchestration | high | 162 | Exam guide, exemplo do guia, exercício do guia, Udacity, dev.to, Educative | 9 | Decomposition that is too narrow; always running the full pipeline. |
| 1.4 | Enforcement and handoff patterns | high | 162 | Exam guide, exemplo do guia, exercício do guia, Udacity, dev.to, Educative | 9 | Relying on prompt instructions where ordering must be guaranteed. |
| 1.1 | Agentic loops and stop_reason | high | 135 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 8 | Parsing the assistant text to decide termination; using an iteration cap as the main stop condition. |
| 1.3 | Subagent invocation, context passing, spawning | high | 135 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 8 | Assuming subagents inherit the coordinator history; spawning one per turn instead of in parallel. |
| 1.5 | Agent SDK hooks | high | 135 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 6 | Asking the model to normalize or police what code can do deterministically. |
| 1.6 | Task decomposition strategies | medium | 81 | Exam guide, exemplo do guia, Educative | 5 | Fixed pipeline for open-ended investigation, or one giant pass for a large review. |
| 1.7 | Session state, resumption and forking | medium | 81 | Exam guide, dev.to, Educative | 4 | Resuming with stale tool results instead of a fresh session with a summary. |

## Domínio 2: Tool Design & MCP Integration (18%)

| Task | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| 2.1 | Tool descriptions and boundaries | high | 108 | Exam guide, exemplo do guia, exercício do guia, Udacity, dev.to, Educative | 10 | Adding few-shot examples or routers before fixing thin descriptions. |
| 2.2 | Structured error responses | medium | 90 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 7 | Generic "operation failed"; treating an empty result as a failure or the reverse. |
| 2.4 | MCP server integration | medium | 90 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 6 | Putting shared servers in user scope; committing secrets instead of ${VAR} expansion. |
| 2.3 | Tool distribution and tool_choice | medium | 72 | Exam guide, exemplo do guia, dev.to, Educative | 7 | Giving every agent every tool; confusing "auto", "any" and forced selection. |
| 2.5 | Built-in tools | low | 36 | Exam guide, Educative | 3 | Glob for content search; reading the whole codebase up front. |

## Domínio 3: Claude Code Configuration & Workflows (20%)

| Task | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| 3.1 | CLAUDE.md hierarchy and modularity | high | 100 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 7 | Team rules stored in ~/.claude/CLAUDE.md, invisible to teammates. |
| 3.2 | Custom commands and skills | high | 100 | Exam guide, exemplo do guia, exercício do guia, Udacity, Educative | 7 | Personal vs project location; verbose skills polluting the main context. |
| 3.4 | Plan mode vs direct execution | high | 100 | Exam guide, exemplo do guia, exercício do guia, dev.to, Educative | 6 | Starting to edit when complexity is already stated in the task. |
| 3.6 | Claude Code in CI/CD | high | 100 | Exam guide, exemplo do guia, Udacity, dev.to, Educative | 8 | Forgetting -p; letting the generating session review its own code. |
| 3.3 | Path-specific rules | medium | 80 | Exam guide, exemplo do guia, exercício do guia, Educative | 4 | Subdirectory CLAUDE.md for conventions spread across the repository. |
| 3.5 | Iterative refinement | low | 40 | Exam guide, Educative | 4 | Rewording prose again instead of giving concrete input/output examples or tests. |

## Domínio 4: Prompt Engineering & Structured Output (20%)

| Task | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| 4.5 | Batch processing | high | 120 | Exam guide, exemplo do guia, exercício do guia, Udacity, dev.to, Educative | 8 | Using batches for blocking workflows. |
| 4.3 | Structured output with tools and schemas | high | 100 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 8 | Believing a valid schema means correct values; required fields that force fabrication. |
| 4.2 | Few-shot prompting | medium | 80 | Exam guide, exercício do guia, dev.to, Educative | 5 | Many near-identical examples; none covering the ambiguous case. |
| 4.4 | Validation, retry and feedback loops | medium | 80 | Exam guide, exercício do guia, dev.to, Educative | 6 | Retrying when the information is simply not in the source. |
| 4.6 | Multi-instance and multi-pass review | medium | 80 | Exam guide, exemplo do guia, exercício do guia, Educative | 5 | A bigger context window as the fix for attention dilution. |
| 4.1 | Explicit criteria and false positives | low | 60 | Exam guide, exercício do guia, Educative | 5 | "Be conservative" instead of categorical criteria. |

## Domínio 5: Context Management & Reliability (15%)

| Task | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| 5.2 | Escalation and ambiguity resolution | medium | 90 | Exam guide, exemplo do guia, exercício do guia, Udacity, dev.to, Educative | 6 | Sentiment or self-reported confidence as the escalation trigger. |
| 5.1 | Context preservation in long interactions | medium | 75 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 6 | Summarizing away amounts and dates; keeping 40 fields when 5 matter. |
| 5.3 | Error propagation across agents | medium | 75 | Exam guide, exemplo do guia, exercício do guia, dev.to, Educative | 5 | Swallowing failures as empty success, or killing the whole workflow. |
| 5.5 | Human review and confidence calibration | medium | 75 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 3 | Aggregate accuracy hiding a bad segment. |
| 5.6 | Provenance and uncertainty | low | 60 | Exam guide, exercício do guia, dev.to, Educative | 4 | Picking one of two conflicting figures; losing claim-source links. |
| 5.4 | Context in large codebase exploration | low | 45 | Exam guide, dev.to, Educative | 3 | Trusting degraded long-session memory instead of scratchpads and subagents. |
