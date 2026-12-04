"""Dados e regras do atendimento. Python puro: dá para testar sem modelo e sem custo."""

LIMITE_REEMBOLSO = 500.0

CLIENTES = {"ana@exemplo.com": {"id": "C1", "nome": "Ana"}}
PEDIDOS = {
    "P100": {"cliente": "C1", "valor": 129.90, "status": "entregue com defeito"},
    "P200": {"cliente": "C1", "valor": 890.00, "status": "entregue com defeito"},
}


def erro(categoria, mensagem, repetir=False):
    """Erro estruturado: o que houve, se vale repetir e o que fazer."""
    return {"ok": False, "categoria": categoria, "repetir": repetir, "mensagem": mensagem}


def buscar_cliente(email):
    cliente = CLIENTES.get(email.strip().lower())
    if not cliente:
        return erro("validacao", "Cliente não encontrado. Peça outro e-mail.")
    return {"ok": True, **cliente}


def consultar_pedido(pedido_id, cliente_id):
    pedido = PEDIDOS.get(pedido_id)
    if not pedido or pedido["cliente"] != cliente_id:
        return erro("validacao", "Pedido não encontrado para este cliente.")
    return {"ok": True, "pedido_id": pedido_id, **pedido}


def motivo_para_bloquear(pedido_id, valor, verificados):
    """Regra de negócio aplicada em código. Devolve o motivo do bloqueio ou None."""
    pedido = PEDIDOS.get(pedido_id)
    if not pedido or pedido["cliente"] not in verificados:
        return "Identifique o cliente com buscar_cliente antes de reembolsar."
    if valor <= 0 or valor > pedido["valor"]:
        return "O valor precisa ser positivo e não passar o valor do pedido."
    if valor > LIMITE_REEMBOLSO:
        return f"Acima de {LIMITE_REEMBOLSO:.2f}: use escalar_para_humano."
    return None
