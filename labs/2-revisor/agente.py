import asyncio

from claude_agent_sdk import (
    AgentDefinition, AssistantMessage, ClaudeAgentOptions, ClaudeSDKClient, HookMatcher,
    ResultMessage, TextBlock, ToolUseBlock,
)

import regras

LEITURA = ["Read", "Grep", "Glob"]


async def portao_leitura(entrada, tool_use_id, contexto):
    args = entrada["tool_input"]
    # Read usa file_path; Grep e Glob usam path (ausente = raiz do projeto).
    caminho = args.get("file_path") or args.get("path") or "."
    motivo = regras.motivo_para_bloquear(caminho)
    # Uma busca de conteúdo na raiz alcançaria a pasta de segredos.
    if not motivo and entrada["tool_name"] == "Grep" and (regras.PROJETO / caminho).resolve() == regras.PROJETO:
        motivo = "Busque dentro de app/, não na raiz."
    if not motivo:
        return {}
    print(f"\n[hook] bloqueado ({caminho}): {motivo}")
    return {"hookSpecificOutput": {"hookEventName": "PreToolUse",
                                   "permissionDecision": "deny",
                                   "permissionDecisionReason": motivo}}


revisor_seguranca = AgentDefinition(
    description="Revisa um arquivo Python em busca de falhas de segurança.",
    prompt=("Você revisa segurança. Reporte só: injeção de SQL, segredo no código e falta de "
            "verificação de permissão. Para cada achado: arquivo, linha, risco e correção. "
            "Ignore estilo. Se não houver achado, diga isso."),
    tools=LEITURA,  # menor privilégio: só leitura
)

opcoes = ClaudeAgentOptions(
    system_prompt=(
        "Você coordena uma revisão de código. Liste os arquivos de app/, delegue a análise de "
        "segurança ao subagente 'seguranca' informando o caminho de cada arquivo, e junte um "
        "relatório curto em português. Declare o que não foi revisado."),
    cwd=str(regras.PROJETO),
    setting_sources=["project"],  # carrega o CLAUDE.md do projeto revisado
    tools=[*LEITURA, "Agent"],    # sem Write, Edit ou Bash
    allowed_tools=[*LEITURA, "Agent"],
    permission_mode="dontAsk",
    agents={"seguranca": revisor_seguranca},
    hooks={"PreToolUse": [HookMatcher(matcher="Read|Grep|Glob", hooks=[portao_leitura])]},
    max_turns=20,
)


async def main():
    async with ClaudeSDKClient(options=opcoes) as cliente:
        await cliente.query("Revise a segurança deste projeto.")
        async for mensagem in cliente.receive_response():
            if isinstance(mensagem, AssistantMessage):
                quem = "subagente" if mensagem.parent_tool_use_id else "coordenador"
                for bloco in mensagem.content:
                    if isinstance(bloco, TextBlock):
                        print(f"[{quem}] {bloco.text}")
                    elif isinstance(bloco, ToolUseBlock):
                        print(f"[{quem} → {bloco.name}] {bloco.input}")
            elif isinstance(mensagem, ResultMessage):
                # subtype "success" sozinho não basta: falha de login chega com is_error.
                situacao = "ERRO" if mensagem.is_error else mensagem.subtype
                print(f"\n[fim] {situacao} · turnos: {mensagem.num_turns}")


if __name__ == "__main__":
    asyncio.run(main())
