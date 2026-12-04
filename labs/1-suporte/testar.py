"""Testa as regras sem chamar o modelo."""
from regras import buscar_cliente, consultar_pedido, motivo_para_bloquear

assert buscar_cliente("ana@exemplo.com")["id"] == "C1"
assert buscar_cliente("x@exemplo.com")["ok"] is False
assert consultar_pedido("P100", "C2")["ok"] is False

assert "buscar_cliente" in motivo_para_bloquear("P100", 100, set())
assert motivo_para_bloquear("P100", 129.90, {"C1"}) is None
assert "positivo" in motivo_para_bloquear("P100", 999, {"C1"})
assert "humano" in motivo_para_bloquear("P200", 890, {"C1"})

print("Regras OK")
