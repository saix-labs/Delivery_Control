
def criar_entrega(codigo_ean, nome_produto, nome_solicitante):
    """Organiza os dados de uma entrega."""

    codigo_ean = str(codigo_ean).strip()
    nome_produto = nome_produto.strip()
    nome_solicitante = nome_solicitante.strip()

    if not codigo_ean:
        raise ValueError("Informe o código EAN-13.")

    if not nome_produto:
        raise ValueError("Informe o nome do produto.")

    if not nome_solicitante:
        raise ValueError("Informe o nome do solicitante.")

    return {
        "codigo_ean": codigo_ean,
        "produto": nome_produto,
        "solicitante": nome_solicitante,
        "assinatura_solicitante": None,
        "assinatura_gestor": None,
        "geracao_documento": None
    }
