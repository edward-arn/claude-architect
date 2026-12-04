# CCAR-F Study

App de estudo para a certificação **Claude Certified Architect – Foundations (CCAR-F)**, que roda no seu próprio computador (Windows, macOS ou Linux) e pode ser acessado também por tablet ou celular.

> **Aviso:** projeto independente, **não oficial** e sem vínculo com a Anthropic. As questões são originais, escritas a partir de documentação pública, e **não contêm questões reais da prova**. A nota exibida é uma estimativa.

> Primeira vez aqui? Siga o [INSTALL.md](INSTALL.md): ele cobre os pré-requisitos e a instalação com o Claude Code ou manual. Para contribuir, veja o [CONTRIBUTING.md](CONTRIBUTING.md).

## Instalar e subir

Requisito: Docker com Compose v2 (Docker Desktop no Windows e no macOS; Docker Engine com o plugin Compose no Linux). Com o Docker aberto, na pasta do projeto:

```sh
docker compose up -d --build
```

Abra http://localhost:3090.

- A primeira execução precisa de internet (baixa imagens e pacotes). Depois funciona offline: `docker compose up -d`. Só os links de referência e os vídeos do guia (incorporados do YouTube) precisam de internet.
- Parar: `docker compose down`. O histórico fica no volume `ccarf_pg`. `docker compose down -v` **apaga** o histórico.
- Opcional: copie `.env.example` para `.env` para mudar a porta ou a senha do banco. Defina a senha antes da primeira subida.
- Backup do histórico: abra http://localhost:3090/api/export e salve o JSON.

Cada pessoa roda a própria cópia, com o próprio histórico. **O app não tem login**: quem alcançar o endereço pode ver e apagar o histórico. Use apenas em redes de confiança e não o publique na internet.

## Acessar por tablet ou celular

1. Computador e aparelho na mesma rede Wi-Fi.
2. Descubra o IP do computador na rede local:

   | Sistema | Comando |
   |---|---|
   | Windows | `ipconfig`: "Endereço IPv4" do adaptador **Wi-Fi** (ignore WSL e vEthernet) |
   | macOS | `ipconfig getifaddr en0` |
   | Linux | `hostname -I` (use o primeiro endereço da sua rede local) |

3. No aparelho, abra `http://SEU_IP:3090` (troque a porta se mudou `APP_PORT`).
4. Se não abrir, verifique o firewall:

   - **Windows** (PowerShell como administrador, com a rede marcada como *Privada*):

     ```powershell
     New-NetFirewallRule -DisplayName "CCAR-F Study 3090" -Direction Inbound -Protocol TCP -LocalPort 3090 -Action Allow -Profile Private
     ```

     Para remover: `Remove-NetFirewallRule -DisplayName "CCAR-F Study 3090"`.

   - **macOS:** em Ajustes do Sistema → Rede → Firewall, permita conexões de entrada para o Docker.
   - **Linux:** com `firewalld` ou `ufw`, libere a porta 3090/TCP somente para a rede local. Portas publicadas pelo Docker podem ignorar as regras do `ufw`, então não conte com ele para bloquear o acesso.

## Tela inicial

Dois blocos: **Conteúdos** e **Simulados e Provas**.

**Conteúdos** é o guia de estudo, em português ou inglês: abas por domínio, os 30 objetivos do exam guide com diagramas, tabelas, exemplos de código, "evite/prefira", pegadinhas e prioridade; além de visão geral com gráfico de pesos, os 6 cenários, glossário, flashcards e cheat sheets. No fim de cada tópico, **Vamos testar seus conhecimentos?** sorteia 3 questões do banco sobre o tema, com feedback imediato; não entram no histórico. Em parte dos tópicos há vídeos complementares em inglês (canais Anthropic, Claude e AI Engineer), que **não são material oficial da prova**; a lista fica em `frontend/src/content/videos.ts`. A marcação "estudado" fica salva **no navegador de cada aparelho** (diferente do histórico das provas). Os textos ficam em `frontend/src/content/` (inglês em `en/`); após editar, rode `docker compose up -d --build`.

## Laboratório

O menu do guia tem também o **Laboratório**: passo a passo para montar três agentes (atendimento, revisor de código e extrator de notas) com o Claude Agent SDK em Python, numa pasta do seu computador e com o seu próprio login. O código completo está em [labs/](labs/). Rodar os agentes consome o seu plano ou créditos.

## Idiomas

O botão **PT / EN** no cabeçalho troca o idioma de interface, guia, questões, explicações, cenários, flashcards e cheat sheets. A escolha fica salva no navegador de cada aparelho (padrão: português). Termos técnicos e código ficam em inglês. O inglês é o texto original das questões; o português é tradução. **A prova real é em inglês**: antes de fazê-la, treine em EN.

## Modos

| Modo | Como funciona |
|---|---|
| Prova | 60 questões de 4 cenários sorteados, nos pesos dos domínios (16/11/12/12/9). 120 min, navegação livre, marcar para revisar, sem feedback até o fim. Nota 100–1000, corte 720, desempenho por domínio e cenário e revisão completa. |
| Simulado | 10 a 60 questões com feedback imediato. Erro mostra a explicação completa; acerto mostra a resumida (com botão para ver tudo). |
| Estudo | Filtros por domínio, cenário, dificuldade e high-yield. |
| Revisão de erros | Questões cuja última resposta foi errada. Histórico por domínio e evolução entre tentativas. |
| Flashcards e cheat sheets | 40 cartões e um resumo por domínio. |

Detalhes:

- A nota é linear (`100 + 900 × acertos / 60`; passa com 42 de 60). A escala real da Anthropic não é publicada.
- Itens de múltipla resposta só contam se você marcar exatamente as duas corretas.
- O cronômetro é controlado pelo servidor e continua mesmo se a página for fechada.
- O progresso fica no PostgreSQL, então todos os aparelhos que acessam o mesmo computador veem o mesmo histórico.

## Questões

182 questões em `data/bank/domain1.json` … `domain5.json`.

### Adicionar ou editar

```json
{
  "id": "ccar-d1-034",
  "domain": 1,
  "topic": "1.1",
  "scenario": "support",
  "difficulty": "medium",
  "priority": "high",
  "high_yield": true,
  "status": "ok",
  "question": "…",
  "options": { "A": "…", "B": "…", "C": "…", "D": "…" },
  "correct": ["B"],
  "explanation_correct": "…",
  "explanation_wrong": { "A": "…", "C": "…", "D": "…" },
  "key_concept": "…",
  "memory_tip": "…",
  "common_trap": "…",
  "references": ["https://code.claude.com/docs/en/…"]
}
```

- `scenario`: `support`, `codegen`, `research`, `devprod`, `ci` ou `extraction`.
- `topic`: task statement do guia (1.1 a 5.6). `priority` e `high_yield` precisam bater com o tópico.
- Resposta única: opções A–D e 1 letra. Múltipla: A–E, 2 letras e "Choose two" no enunciado.
- Use crases para `código`.
- `pt` é obrigatório: `{ question, options, explanation_correct, explanation_wrong, key_concept, memory_tip, common_trap }`, com as mesmas letras do inglês.

Depois:

```sh
npm run validate          # schema, distribuição, referências, needs_review
docker compose restart backend
```

`npm test` testa o sorteio da prova e o cálculo da nota. `npm run topics` regenera [docs/high-yield-topics.md](docs/high-yield-topics.md). Esses três comandos exigem Node 22.18+, mas não precisam de `npm install`.

## Priorização high-yield

`pontuação = peso do domínio × (1 + relatos públicos que citam o tema + exemplo no guia + exercício no guia)`. Pontuação ≥ 100 é `high` e vira `high_yield`. É uma **estimativa de prioridade**, não a frequência real da prova. Tabela em [docs/high-yield-topics.md](docs/high-yield-topics.md); as fórmulas estão em `scripts/topics.mjs`. O domínio 5 não tem tópico `high` por causa do peso menor (15%), não por ser dispensável.

## Questões `needs_review`

| id | Motivo |
|---|---|
| ccar-d1-014 | Nome da ferramenta de subagentes: `Task` (guia) vs `Agent` (docs atuais). |
| ccar-d2-013 | `tool_choice: "any"` é rejeitado por alguns modelos atuais. |
| ccar-d2-014 | O mesmo para seleção forçada. |
| ccar-d3-008 | `allowed-tools`: o guia diz que restringe; a documentação diz que só pré-aprova. |
| ccar-d4-013 | Structured outputs como alternativa à ferramenta forçada é posterior à ênfase do guia. |

## Divergências entre fontes

Regra: a oficial prevalece. Onde o guia e a documentação atual (ambos oficiais) divergem, a questão explica os dois lados.

| Tema | Fonte A | Fonte B | Decisão |
|---|---|---|---|
| Pesos | Guia: 27/18/20/20/15 | Um post no dev.to: 25/20/20/20/15 | Guia |
| Subagentes | Guia: ferramenta `Task` | Docs: renomeada para `Agent` | Citar os dois |
| `allowed-tools` | Guia: restringe | Docs: só pré-aprova; `disallowed-tools` remove | Seguir docs e avisar. Na prova, reconheça o enquadramento do guia |
| Comandos | Guia: `.claude/commands/` | Docs: comandos foram incorporados às skills (o diretório ainda funciona) | Ambos válidos |
| `tool_choice` | Guia: `any` e forçado | Docs: falham em alguns modelos novos e com extended thinking manual | Ensinar o conceito e avisar |
| Exemplos few-shot | Guia: 2–4 | Docs: 3–5 | Nenhuma questão cobra o número |
| Validade | Guia: 12 meses | Udacity: 6 meses | Guia |
| Taxa | Guia: US$ 125 | Um relato: grátis para parceiros | Guia |

## Limitações

- **O exam guide usado não teve a autenticidade confirmada** (ver [docs/sources.md](docs/sources.md)).
- As respostas foram conferidas contra resumos da documentação e contra o guia, sem revisão por um segundo especialista. Se discordar de alguma, confira o link da referência.
- Muitas questões de julgamento arquitetural se apoiam no guia e nos artigos de engenharia, não em uma frase literal da documentação.
- Alguns conceitos coincidem com os das questões de exemplo do guia, com texto próprio. Acertá-las não mede sozinho a prontidão.
- Os distratores tendem a ser mais fáceis que os de uma prova real. Não trate a nota daqui como previsão.

## Stack

React, Vite e Tailwind (servidos por nginx), NestJS, Prisma, PostgreSQL e Docker Compose. O banco de questões fica em JSON, lido pelo backend na inicialização; o PostgreSQL guarda só tentativas e respostas.

O visual é próprio, inspirado no estilo do Claude, sem logo ou marca da Anthropic.

## Licença

[MIT](LICENSE).
