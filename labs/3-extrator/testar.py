"""Testa a validação sem chamar o modelo."""
from regras import destino, validar

boa = {"fornecedor": "X", "data": "2026-01-10", "total_declarado": 30.0,
       "itens": [{"descricao": "a", "valor": 10.0}, {"descricao": "b", "valor": 20.0}]}
assert validar(boa) == []
assert destino(boa, []) == "aprovado"

ruim = {**boa, "total_declarado": 35.0}
assert "difere" in validar(ruim)[0]
assert destino(ruim, validar(ruim)) == "revisao_humana"
assert destino({**boa, "data": None}, []) == "revisao_humana"

print("Regras OK")
