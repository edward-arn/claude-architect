"""Que caminhos o revisor pode abrir. Python puro, testável sem modelo."""
from pathlib import Path

PROJETO = (Path(__file__).parent / "projeto-exemplo").resolve()
PROIBIDOS = {"config"}  # pastas com segredos


def motivo_para_bloquear(caminho):
    alvo = (PROJETO / caminho).resolve()
    if not alvo.is_relative_to(PROJETO):
        return "Fora do projeto em revisão."
    if PROIBIDOS & {parte.lower() for parte in alvo.relative_to(PROJETO).parts}:
        return "Pasta com segredos: não pode ser lida."
    return None
