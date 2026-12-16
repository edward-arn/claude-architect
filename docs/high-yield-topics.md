# Tópicos high-yield

> **Isto é uma estimativa de prioridade de estudo, não a frequência real da prova.** As provas são confidenciais e ninguém fora da Anthropic conhece a frequência dos temas.

## Architect (CCAR-F)

`pontuação = peso do domínio × (1 + nº de relatos públicos que citam o tema + questão de exemplo no guia + exercício de preparo no guia)`

- Todos os temas abaixo são task statements do exam guide (o "1" da fórmula).
- Relatos considerados: [Udacity](https://www.udacity.com/blog/the-claude-certified-architect-exam-explained-by-someone-who-passed-it/), [dev.to](https://dev.to/suraj_khaitan_f893c243958/i-passed-the-claude-certified-architect-foundations-cca-f-exam-my-journey-lessons-and-98j), [Educative](https://www.educative.io/blog/claude-certified-architect-certification-guide). A atribuição tema → relato é um julgamento meu a partir dos resumos.
- `high` ≥ 100; `medium` ≥ 70; abaixo disso, `low`. Questões `high` recebem `high_yield: true`.

### Domínio 1: Agentic Architecture & Orchestration (27%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| 1.2 | Coordinator-subagent orchestration | high | 162 | Exam guide, exemplo do guia, exercício do guia, Udacity, dev.to, Educative | 15 | Decomposition that is too narrow; always running the full pipeline. |
| 1.4 | Enforcement and handoff patterns | high | 162 | Exam guide, exemplo do guia, exercício do guia, Udacity, dev.to, Educative | 11 | Relying on prompt instructions where ordering must be guaranteed. |
| 1.1 | Agentic loops and stop_reason | high | 135 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 10 | Parsing the assistant text to decide termination; using an iteration cap as the main stop condition. |
| 1.3 | Subagent invocation, context passing, spawning | high | 135 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 16 | Assuming subagents inherit the coordinator history; spawning one per turn instead of in parallel. |
| 1.5 | Agent SDK hooks | high | 135 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 9 | Asking the model to normalize or police what code can do deterministically. |
| 1.6 | Task decomposition strategies | medium | 81 | Exam guide, exemplo do guia, Educative | 8 | Fixed pipeline for open-ended investigation, or one giant pass for a large review. |
| 1.7 | Session state, resumption and forking | medium | 81 | Exam guide, dev.to, Educative | 8 | Resuming with stale tool results instead of a fresh session with a summary. |

### Domínio 2: Tool Design & MCP Integration (18%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| 2.1 | Tool descriptions and boundaries | high | 108 | Exam guide, exemplo do guia, exercício do guia, Udacity, dev.to, Educative | 11 | Adding few-shot examples or routers before fixing thin descriptions. |
| 2.2 | Structured error responses | medium | 90 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 9 | Generic "operation failed"; treating an empty result as a failure or the reverse. |
| 2.4 | MCP server integration | medium | 90 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 13 | Putting shared servers in user scope; committing secrets instead of ${VAR} expansion. |
| 2.3 | Tool distribution and tool_choice | medium | 72 | Exam guide, exemplo do guia, dev.to, Educative | 11 | Giving every agent every tool; confusing "auto", "any" and forced selection. |
| 2.5 | Built-in tools | low | 36 | Exam guide, Educative | 9 | Glob for content search; reading the whole codebase up front. |

### Domínio 3: Claude Code Configuration & Workflows (20%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| 3.1 | CLAUDE.md hierarchy and modularity | high | 100 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 13 | Team rules stored in ~/.claude/CLAUDE.md, invisible to teammates. |
| 3.2 | Custom commands and skills | high | 100 | Exam guide, exemplo do guia, exercício do guia, Udacity, Educative | 12 | Personal vs project location; verbose skills polluting the main context. |
| 3.4 | Plan mode vs direct execution | high | 100 | Exam guide, exemplo do guia, exercício do guia, dev.to, Educative | 8 | Starting to edit when complexity is already stated in the task. |
| 3.6 | Claude Code in CI/CD | high | 100 | Exam guide, exemplo do guia, Udacity, dev.to, Educative | 10 | Forgetting -p; letting the generating session review its own code. |
| 3.3 | Path-specific rules | medium | 80 | Exam guide, exemplo do guia, exercício do guia, Educative | 8 | Subdirectory CLAUDE.md for conventions spread across the repository. |
| 3.5 | Iterative refinement | low | 40 | Exam guide, Educative | 7 | Rewording prose again instead of giving concrete input/output examples or tests. |

### Domínio 4: Prompt Engineering & Structured Output (20%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| 4.5 | Batch processing | high | 120 | Exam guide, exemplo do guia, exercício do guia, Udacity, dev.to, Educative | 11 | Using batches for blocking workflows. |
| 4.3 | Structured output with tools and schemas | high | 100 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 12 | Believing a valid schema means correct values; required fields that force fabrication. |
| 4.2 | Few-shot prompting | medium | 80 | Exam guide, exercício do guia, dev.to, Educative | 8 | Many near-identical examples; none covering the ambiguous case. |
| 4.4 | Validation, retry and feedback loops | medium | 80 | Exam guide, exercício do guia, dev.to, Educative | 10 | Retrying when the information is simply not in the source. |
| 4.6 | Multi-instance and multi-pass review | medium | 80 | Exam guide, exemplo do guia, exercício do guia, Educative | 8 | A bigger context window as the fix for attention dilution. |
| 4.1 | Explicit criteria and false positives | low | 60 | Exam guide, exercício do guia, Educative | 7 | "Be conservative" instead of categorical criteria. |

### Domínio 5: Context Management & Reliability (15%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| 5.2 | Escalation and ambiguity resolution | medium | 90 | Exam guide, exemplo do guia, exercício do guia, Udacity, dev.to, Educative | 7 | Sentiment or self-reported confidence as the escalation trigger. |
| 5.1 | Context preservation in long interactions | medium | 75 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 10 | Summarizing away amounts and dates; keeping 40 fields when 5 matter. |
| 5.3 | Error propagation across agents | medium | 75 | Exam guide, exemplo do guia, exercício do guia, dev.to, Educative | 7 | Swallowing failures as empty success, or killing the whole workflow. |
| 5.5 | Human review and confidence calibration | medium | 75 | Exam guide, exercício do guia, Udacity, dev.to, Educative | 6 | Aggregate accuracy hiding a bad segment. |
| 5.6 | Provenance and uncertainty | low | 60 | Exam guide, exercício do guia, dev.to, Educative | 7 | Picking one of two conflicting figures; losing claim-source links. |
| 5.4 | Context in large codebase exploration | low | 45 | Exam guide, dev.to, Educative | 9 | Trusting degraded long-session memory instead of scratchpads and subagents. |

## Associate (CCAO-F)

`pontuação = peso do domínio × (1 + nº de relatos públicos que citam o tema + questão de exemplo no guia)`

- Os 21 temas são as habilidades do exam guide v1.1, em vigor desde 7 de dezembro de 2026.
- Quase todos os relatos são da versão **anterior** da prova e são vagos por causa do acordo de confidencialidade. A atribuição tema → relato é um julgamento meu. Links em [fontes](sources.md).
- `high` ≥ 60; `medium` ≥ 45; abaixo disso, `low`.

### Domínio 1: Task Definition and Prompting (15%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| A1.1 | Prompt construction | high | 60 | Exam guide, Serverworks, AWS Builder, CertSafari | 10 | Asking for a "better" text without audience, constraints or source. |
| A1.2 | Task decomposition and sequencing | medium | 45 | Exam guide, Serverworks, AWS Builder | 10 | One giant prompt, or stages with no checkpoint between them. |
| A1.3 | Prompt diagnosis and iteration | low | 30 | Exam guide, Serverworks | 10 | Rewording or switching models before finding the missing piece. |

### Domínio 2: Output Evaluation and Quality Control (20%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| A2.2 | Hallucination detection and verification | high | 100 | Exam guide, exemplo do guia, Serverworks, note/forestwaterfall, CertSafari | 11 | Trusting a citation because it exists, or asking Claude to validate itself. |
| A2.1 | Output evaluation and fitness for purpose | high | 80 | Exam guide, Serverworks, AWS Builder, CertSafari | 11 | Taking fluent text as correct text. |
| A2.3 | Review depth and escalation | high | 60 | Exam guide, Serverworks, note/forestwaterfall | 10 | Same review for an internal draft and a client deliverable. |
| A2.4 | Output adaptation and format selection | low | 20 | Exam guide | 10 | Letting the model add up numbers in prose when the result must be exact. |

### Domínio 3: Capability, Model, and Context Selection (15%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| A3.1 | Capability selection | high | 60 | Exam guide, Serverworks, zawato, CertSafari | 11 | Reaching for the most elaborate feature instead of the one the task needs. |
| A3.2 | Model and effort selection | high | 60 | Exam guide, Serverworks, zawato, Unicrew | 11 | Using the top tier for everything. |
| A3.3 | Context and memory management | medium | 45 | Exam guide, Serverworks, Qiita/kanoshin | 11 | Pushing on with a degraded chat; thinking that deleting a chat deletes its memories. |

### Domínio 4: Workflow Design and Integration (18%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| A4.1 | End-to-end deliverable workflows | high | 72 | Exam guide, Serverworks, zawato, CertSafari | 10 | Skipping requirements and going straight to the final text. |
| A4.2 | Delegation and workflow redesign | medium | 54 | Exam guide, note/chasoso, CertSafari | 10 | Automating irreversible or empathy-heavy steps. |
| A4.4 | Capability communication | medium | 54 | Exam guide, Zenn/ell, Serverworks | 9 | Promising full automation, or scaring people away from a good use. |
| A4.3 | Repeatable workflow design | low | 36 | Exam guide, CertSafari | 10 | A workflow that only its author can run. |

### Domínio 5: Configuration and Knowledge Management (15%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| A5.1 | Project configuration | high | 60 | Exam guide, Serverworks, zawato, CertSafari | 8 | Mixing clients in one Project; rules buried in a reference file. |
| A5.3 | Persistent-instruction design | medium | 45 | Exam guide, Serverworks, CertSafari | 7 | One-off details inside permanent instructions. |
| A5.4 | Configuration lifecycle and degradation | medium | 45 | Exam guide, exemplo do guia, Serverworks | 8 | Rewriting instructions that did not change. |
| A5.2 | Connector and knowledge management | low | 30 | Exam guide, CertSafari | 7 | Connecting or uploading everything "just in case". |

### Domínio 6: Responsible Use, Data Protection, and Governance (17%)

| Tema | Tópico | Prioridade | Pontos | Fontes | Questões | Pegadinha comum |
|---|---|---|---:|---|---:|---|
| A6.1 | Use-case appropriateness | high | 68 | Exam guide, Serverworks, Qiita/Ryuki, NRI | 12 | Yes or no, forgetting "appropriate with safeguards". |
| A6.2 | Data protection in practice | high | 68 | Exam guide, exemplo do guia, Serverworks, CertSafari | 12 | Treating incognito or restricted access as anonymization. |
| A6.3 | Policy, ethics and diligence | high | 68 | Exam guide, Serverworks, Qiita/Ryuki, AWS Builder | 12 | Training people when the rule does not exist, or writing a rule nobody was taught. |
