"""Testa o bloqueio de caminhos sem chamar o modelo."""
from regras import PROJETO, motivo_para_bloquear

assert motivo_para_bloquear("app/pedidos.py") is None
assert motivo_para_bloquear(str(PROJETO / "app" / "pedidos.py")) is None
assert "segredos" in motivo_para_bloquear("config/segredos.txt")
assert "segredos" in motivo_para_bloquear("app/../config/segredos.txt")
assert "Fora" in motivo_para_bloquear("../regras.py")

print("Regras OK")
