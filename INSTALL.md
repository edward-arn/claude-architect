# Como instalar

App de estudo para as certificações **Claude Certified Associate – Foundations (CCAO-F)** e **Claude Certified Architect – Foundations (CCAR-F)**: conteúdo ilustrado, questões, simulados e prova cronometrada, tudo rodando no seu computador (Windows, macOS ou Linux). Material não oficial.

## Pré-requisitos

| Sistema | O que instalar |
|---|---|
| Windows | [Git](https://git-scm.com/downloads) e [Docker Desktop](https://www.docker.com/products/docker-desktop/) (usa WSL 2) |
| macOS | [Git](https://git-scm.com/downloads) e [Docker Desktop](https://www.docker.com/products/docker-desktop/) |
| Linux | Git e [Docker Engine](https://docs.docker.com/engine/install/) com o plugin Compose |

Sem Git, baixe pelo botão **Code → Download ZIP** no GitHub, extraia e abra um terminal na pasta.

## Baixar

No terminal (PowerShell no Windows):

```sh
git clone https://github.com/edward-arn/claude-architect.git
cd claude-architect
```

## Com o Claude Code (recomendado)

Com o [Claude Code](https://code.claude.com/docs/en/setup) instalado, abra-o na pasta do projeto:

```sh
claude
```

E escreva:

> Rode o agente instalador e deixe o projeto funcionando nesta máquina.

O agente verifica o que existe, **pede sua permissão** antes de instalar qualquer coisa, sobe o app e confere se respondeu.

## Manualmente

Com o Docker aberto, na pasta do projeto:

```sh
docker compose up -d --build
```

Abra http://localhost:3090. A primeira vez leva alguns minutos e precisa de internet.

## Problemas comuns

| Sintoma | O que fazer |
|---|---|
| `Cannot connect to the Docker daemon` | Abra o Docker Desktop ou inicie o serviço do Docker |
| `permission denied` no socket do Docker (Linux) | Rode com `sudo` ou siga os [passos pós-instalação](https://docs.docker.com/engine/install/linux-postinstall/) |
| `port is already allocated` | Copie `.env.example` para `.env`, mude `APP_PORT` e suba de novo |

## Dia a dia

| Quero | Comando |
|---|---|
| Subir | `docker compose up -d` |
| Parar | `docker compose down` |
| Atualizar | `git pull` e depois `docker compose up -d --build` |
| Ver erros | `docker compose logs backend frontend` |

Seu histórico de provas fica só na sua máquina. Para acessar por tablet ou celular, veja o [README](README.md#acessar-por-tablet-ou-celular). Outros problemas estão no [AGENTS.md](AGENTS.md#problemas-comuns).
