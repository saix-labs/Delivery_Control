from services.delivery import criar_entrega
from services.document import gerar_documento


# Dados fictícios para o teste
entrega = criar_entrega(
    codigo_ean="7891234567890",
    nome_produto="Teclado USB",
    nome_solicitante="João da Silva"
)

# Gera o documento PDF
caminho = gerar_documento(entrega)

print("Documento gerado com sucesso!")
print(f"Local do arquivo: {caminho}")