"""Esquema e validação das notas. Python puro, testável sem modelo."""

ESQUEMA = {
    "type": "object",
    "properties": {
        "fornecedor": {"type": "string"},
        "data": {"type": ["string", "null"], "description": "AAAA-MM-DD, ou null se não constar"},
        "itens": {"type": "array", "items": {
            "type": "object",
            "properties": {"descricao": {"type": "string"}, "valor": {"type": "number"}},
            "required": ["descricao", "valor"], "additionalProperties": False}},
        "total_declarado": {"type": "number"},
    },
    "required": ["fornecedor", "data", "itens", "total_declarado"],
    "additionalProperties": False,
}


def validar(nota):
    """O esquema garante a forma; o código confere o sentido."""
    erros = []
    if not nota["itens"]:
        erros.append("Nenhum item foi extraído.")
    soma = round(sum(item["valor"] for item in nota["itens"]), 2)
    if soma != round(nota["total_declarado"], 2):
        erros.append(f"Soma dos itens ({soma}) difere do total declarado ({nota['total_declarado']}).")
    return erros


def destino(nota, erros):
    if erros or nota["data"] is None:
        return "revisao_humana"
    return "aprovado"
