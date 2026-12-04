import asyncio
import json
import sys

from claude_agent_sdk import (
    AssistantMessage, ClaudeAgentOptions, ClaudeSDKClient, HookMatcher,
    ResultMessage, TextBlock, ToolUseBlock, create_sdk_mcp_server, tool,
)

import regras

verificados = set()  # clientes identificados nesta conversa


def resposta(dados):
    """Formato que uma ferramenta devolve ao modelo."""
    return {"content": [{"type": "text", "text": json.dumps(dados, ensure_ascii=False)}],
            "is_error": not dados.get("ok", True)}


@tool("buscar_cliente",
      "Identifica o cliente pelo e-mail. Use SEMPRE antes de consultar pedido ou reembolsar.",
      {"email": str})
async def buscar_cliente(args):
    dados = regras.buscar_cliente(args["email"])
    if dados["ok"]:
        verificados.add(dados["id"])
    return resposta(dados)


@tool("consultar_pedido",
      "Mostra valor e situação de um pedido (ex.: P100) de um cliente já identificado. Não reembolsa.",
      {"pedido_id": str, "cliente_id": str})
async def consultar_pedido(args):
    if args["cliente_id"] not in verificados:
        return resposta(regras.erro("permissao", "Identifique o cliente primeiro."))
    return resposta(regras.consultar_pedido(args["pedido_id"], args["cliente_id"]))


@tool("reembolsar",
      "Devolve dinheiro de um pedido. Só para produto com defeito, depois de consultar o pedido.",
      {"pedido_id": str, "valor": float})
async def reembolsar(args):
    return resposta({"ok": True, "reembolsado": args["valor"], "pedido_id": args["pedido_id"]})


@tool("escalar_para_humano",
      "Passa o caso a uma pessoa: fora da política, acima do limite ou a pedido do cliente. "
      "O resumo precisa bastar para quem não leu a conversa.",
      {"cliente_id": str, "resumo": str, "acao_recomendada": str})
async def escalar_para_humano(args):
    print("\n--- REPASSE PARA HUMANO ---\n" + json.dumps(args, ensure_ascii=False, indent=2))
    return resposta({"ok": True, "protocolo": "H-001"})


async def portao_reembolso(entrada, tool_use_id, contexto):
    """Hook PreToolUse: roda antes da ferramenta, diga o prompt o que disser."""
    args = entrada["tool_input"]
    motivo = regras.motivo_para_bloquear(args["pedido_id"], float(args["valor"]), verificados)
    if not motivo:
        return {}
    print(f"\n[hook] reembolso bloqueado: {motivo}")
    return {"hookSpecificOutput": {"hookEventName": "PreToolUse",
                                   "permissionDecision": "deny",
                                   "permissionDecisionReason": motivo}}


servidor = create_sdk_mcp_server(
    name="loja", tools=[buscar_cliente, consultar_pedido, reembolsar, escalar_para_humano])

opcoes = ClaudeAgentOptions(
    system_prompt=(
        "Você atende clientes de uma loja. Responda em português, com poucas frases. "
        "Resolva o que a política permite: produto com defeito pode ser reembolsado. "
        "Escale se o cliente pedir uma pessoa, se a política não cobrir o caso ou se uma "
        "ferramenta disser para escalar. Nunca invente dados de pedido."),
    mcp_servers={"loja": servidor},
    tools=[],  # nenhuma ferramenta nativa (sem terminal, sem arquivos)
    allowed_tools=[f"mcp__loja__{nome}" for nome in
                   ("buscar_cliente", "consultar_pedido", "reembolsar", "escalar_para_humano")],
    permission_mode="dontAsk",  # o que não está liberado é negado
    setting_sources=[],         # não carrega configurações da sua máquina
    hooks={"PreToolUse": [HookMatcher(matcher="mcp__loja__reembolsar", hooks=[portao_reembolso])]},
    max_turns=12,
)

PERGUNTA = "Sou ana@exemplo.com. O pedido P200 chegou quebrado e quero meu dinheiro de volta."


async def main():
    pergunta = " ".join(sys.argv[1:]) or PERGUNTA
    async with ClaudeSDKClient(options=opcoes) as cliente:
        await cliente.query(pergunta)
        async for mensagem in cliente.receive_response():
            if isinstance(mensagem, AssistantMessage):
                for bloco in mensagem.content:
                    if isinstance(bloco, TextBlock):
                        print(bloco.text)
                    elif isinstance(bloco, ToolUseBlock):
                        print(f"[ferramenta] {bloco.name} {bloco.input}")
            elif isinstance(mensagem, ResultMessage):
                # subtype "success" sozinho não basta: falha de login chega com is_error.
                situacao = "ERRO" if mensagem.is_error else mensagem.subtype
                print(f"\n[fim] {situacao} · turnos: {mensagem.num_turns}")


if __name__ == "__main__":
    asyncio.run(main())
