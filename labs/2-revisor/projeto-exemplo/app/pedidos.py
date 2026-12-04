# Código com falhas de propósito, para o agente revisar.
ADMIN_TOKEN = "valor-falso-de-exemplo"


def buscar_pedido(db, pedido_id):
    return db.execute("SELECT * FROM pedidos WHERE id = '" + pedido_id + "'")


def cancelar_pedido(db, usuario, pedido_id):
    db.execute("UPDATE pedidos SET status = 'cancelado' WHERE id = ?", (pedido_id,))
