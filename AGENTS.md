# AGENTS.md

Instruções para agentes de IA (Claude Code e outros) que forem instalar, rodar ou alterar este projeto. Converse com a pessoa em português.

## O que é

App local de estudo para duas certificações, Claude Certified Associate – Foundations (CCAO-F) e Claude Certified Architect – Foundations (CCAR-F): guia de conteúdos, 500 questões no estilo da prova (210 + 290), simulados e prova cronometrada. A pessoa escolhe o nome e depois a certificação. Material **não oficial**, sem questões reais da prova.

## Instalar e rodar

Objetivo: app respondendo em http://localhost:3090.

**Regra de permissão:** antes de instalar qualquer programa, alterar o firewall, habilitar recurso do sistema (WSL, virtualização) ou reiniciar a máquina, **explique o que será feito e peça autorização**. Sem um "sim", não faça. Nunca apague volumes (`docker compose down -v`) sem pedido explícito: isso destrói o histórico de estudo.

### 1. Verificar pré-requisitos

Só dois são necessários para usar o app: **Git** e **Docker com Compose v2**. Node, npm e PostgreSQL **não** precisam ser instalados (rodam em contêineres).

```
git --version
docker --version
docker compose version
docker info
```

- `docker info` com erro e Docker instalado: o Docker não está aberto. Peça para abrir o Docker Desktop (ou inicie, com permissão) e espere ficar pronto.
- Node 22.18+ é **opcional**, apenas para `npm run validate` e `npm test`.

### 2. Instalar o que faltar (somente com permissão)

| Sistema | Git | Docker |
|---|---|---|
| Windows | `winget install --id Git.Git -e` | `winget install --id Docker.DockerDesktop -e` |
| macOS (Homebrew) | `brew install git` | `brew install --cask docker` |
| Linux | gerenciador da distribuição | seguir https://docs.docker.com/engine/install/ (inclui o plugin compose) |

- No Windows, o Docker Desktop precisa do WSL 2 (`wsl --install`, como administrador) e costuma exigir reinicialização. Avise antes.
- Depois de instalar, a pessoa precisa abrir o Docker Desktop uma vez e aceitar os termos; o Docker Desktop tem regras de licença para uso em empresas grandes. Pode ser necessário abrir um terminal novo.

### 3. Subir

Na raiz do projeto:

```
docker compose up -d --build
```

A primeira vez baixa imagens e pacotes (precisa de internet, alguns minutos). `.env` é opcional: copie `.env.example` apenas para mudar porta ou senha. Defina a senha **antes** da primeira subida.

### 4. Conferir (não declare sucesso sem isto)

```
docker compose ps
curl http://localhost:3090/api/health
```

Esperado: `postgres`, `backend` e `frontend` saudáveis e `{"ok":true,"questions":500}` (o número cresce se alguém adicionar questões). No PowerShell use `curl.exe` ou `Invoke-RestMethod`. Os serviços podem levar até um minuto.

### 5. Entregar

Informe a URL local e, se a pessoa quiser usar tablet ou celular, o endereço `http://IP_DA_MAQUINA:3090` (Windows: `ipconfig`, adaptador Wi-Fi; macOS: `ipconfig getifaddr en0`; Linux: `hostname -I`). Se não abrir no outro aparelho, ofereça liberar a porta (peça permissão; ver README).

## Problemas comuns

| Sintoma | O que fazer |
|---|---|
| `port is already allocated` | Criar `.env` com `APP_PORT=3190` (ou outra livre) e subir de novo |
| `Cannot connect to the Docker daemon` | Abrir o Docker Desktop / iniciar o serviço |
| Serviço não fica saudável | `docker compose logs backend frontend` |
| Erro de senha do banco após editar `.env` | O volume guarda a senha antiga; volte à anterior. Apagar o volume só com autorização |
| Falha de download no build | Verificar internet, proxy ou VPN e repetir |

## Mapa do projeto

| Caminho | Conteúdo |
|---|---|
| `frontend/src/main.tsx` | Telas de início, simulados, prova e resultado |
| `frontend/src/Certifications.tsx`, `cert.ts`, `Official.tsx` | Escolha da certificação e resultado da prova real. O navegador envia `x-certification` em cada pedido |
| `frontend/src/content/associate/` | Guia do Associate, com português e inglês lado a lado (`b('pt', 'en')`) |
| `frontend/src/Content.tsx`, `frontend/src/content/` | Guia de estudo. Questões comentadas, reflexões e temas ligados ficam em `content/practice/` (e `content/en/practice/`) |
| `backend/src/main.ts`, `backend/src/exam.ts` | API; sorteio da prova e nota |
| `backend/prisma/schema.prisma` | Usuários, temas estudados, questões, tentativas e respostas (PostgreSQL) |
| `backend/src/feedback.ts` | Regras do feedback de estudo |
| `data/bank/*.json` | Carga de questões novas (schema no README). A fonte oficial é a tabela `Question` |
| `labs/` | Agentes do Laboratório (Python). Após editar, regenere `frontend/src/content/labCode.ts`; `npm test` compara. Nunca rode com a conta da pessoa sem pedido |
| `data/study/`, `data/study/ccao-f/`, `data/meta.json` | Flashcards e cheat sheets (Architect e Associate); certificações, domínios e cenários |
| `scripts/` | Validador, detector de pistas nas opções (`quality.mjs`), sincronização de questões com o banco (`sync-questions.mjs`), reescrita em lote mantendo as letras (`apply-rewrites.py`) e priorização de temas |
| `docs/` | Fontes e temas high-yield |

Stack: React + Vite + Tailwind (nginx), NestJS + Prisma, PostgreSQL, Docker Compose.

## Ao alterar o projeto

- Questões novas: adicionar em `data/bank/` com `id` inédito, rodar `npm run validate` e `docker compose restart backend`.
- Questão do Associate: `"cert": "ccao-f"`, `scenario` vazio e tópico `A1.1` a `A6.3`. Sem `cert`, a questão é do Architect.
- O relatório oficial de nota tem foto e dados pessoais: nunca versione o PDF nem escreva a nota da pessoa em arquivos do repositório.
- Correção de questão existente: editar o JSON, `npm run validate` e `node scripts/sync-questions.mjs | docker compose exec -T postgres psql -U ccarf -d ccarf -v ON_ERROR_STOP=1` (o JSON sozinho não sobrescreve o banco). Peça autorização antes de alterar dados. Não troque a letra correta de questão já respondida.
- Estilo de prova: enunciado concreto no cenário, opções de tamanho parecido, sem palavras absolutas só nas erradas. O validador falha se as pistas passarem dos limites.
- Código ou conteúdo do guia: `npm test` e `docker compose up -d --build`.
- O app é bilíngue: toda questão tem o campo `pt`; textos de interface usam `t('pt', 'en')` (`frontend/src/i18n.ts`); guia em `frontend/src/content/` e `content/en/`; material em `data/study/*.json` e `*.pt.json`.
- Fatos técnicos precisam de referência oficial; sem confirmação, usar `status: "needs_review"`.
- Nunca incluir questões reais ou vazadas da prova, nem copiar simulados de terceiros.
