# Como instalar (para quem recebeu este repositório)

App de estudo para a certificação **Claude Certified Architect – Foundations (CCAR-F)**: conteúdo ilustrado, questões, simulados e prova cronometrada, tudo rodando no seu computador. Material não oficial.

## Com o Claude Code (recomendado)

1. Peça ao dono do repositório para adicionar você como colaborador (o repositório é privado) e aceite o convite no GitHub.
2. Clone e abra o Claude Code na pasta:

   ```
   git clone https://github.com/edward-arn/claude-architect.git
   cd claude-architect
   claude
   ```

3. Escreva:

   > Rode o agente instalador e deixe o projeto funcionando nesta máquina.

O agente verifica o que existe, **pede sua permissão** antes de instalar qualquer coisa, sobe o app e confere se respondeu. Depois é só abrir http://localhost:3090.

Se você ainda não tem Git, baixe o repositório pelo botão **Code → Download ZIP** no GitHub.

## Manualmente

Pré-requisitos: [Git](https://git-scm.com/downloads) e [Docker Desktop](https://www.docker.com/products/docker-desktop/) (no Linux, Docker Engine com o plugin Compose). Com o Docker aberto, na pasta do projeto:

```
docker compose up -d --build
```

Abra http://localhost:3090.

## Dia a dia

| Quero | Comando |
|---|---|
| Subir | `docker compose up -d` |
| Parar | `docker compose down` |
| Atualizar | `git pull` e depois `docker compose up -d --build` |
| Ver erros | `docker compose logs backend frontend` |

Seu histórico de provas fica só na sua máquina. Para usar no tablet e resolver problemas, veja o [README](README.md) e o [AGENTS.md](AGENTS.md).
