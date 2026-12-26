
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo

from PIL import Image as PILImage, UnidentifiedImageError

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Image,
    Table,
    TableStyle,
    HRFlowable
)


# Caminhos do projeto
BASE_DIR = Path(__file__).resolve().parent.parent

PASTA_DOCUMENTOS = BASE_DIR / "documentos_gerados"
CAMINHO_LOGO = BASE_DIR / "assets" / "company_logo.png"


def gerar_documento(dados_entrega):
    """Gera o termo de entrega de material em PDF."""

    # Cria a pasta de documentos, caso ainda não exista
    PASTA_DOCUMENTOS.mkdir(exist_ok=True)

    # Nome do arquivo
    agora = datetime.now(ZoneInfo("America/Sao_Paulo"))
    nome_arquivo = f"entrega_{agora.strftime('%Y%m%d_%H%M%S_%f')}.pdf"
    caminho_pdf = PASTA_DOCUMENTOS / nome_arquivo

    # Configuração do documento A4
    documento = SimpleDocTemplate(
        str(caminho_pdf),
        pagesize=A4,
        rightMargin=22 * mm,
        leftMargin=22 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm
    )

    # Estilos
    estilos = getSampleStyleSheet()

    titulo = ParagraphStyle(
        "TituloDocumento",
        parent=estilos["Title"],
        fontName="Helvetica-Bold",
        fontSize=16,
        leading=20,
        alignment=TA_CENTER,
        textColor=colors.HexColor("#244C3A"),
        spaceAfter=5
    )

    subtitulo = ParagraphStyle(
        "Subtitulo",
        parent=estilos["Normal"],
        fontSize=9,
        alignment=TA_CENTER,
        textColor=colors.HexColor("#666666")
    )

    secao = ParagraphStyle(
        "Secao",
        parent=estilos["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#244C3A"),
        spaceBefore=10,
        spaceAfter=7
    )

    texto = ParagraphStyle(
        "Texto",
        parent=estilos["Normal"],
        fontSize=10,
        leading=15
    )

    texto_pequeno = ParagraphStyle(
        "TextoPequeno",
        parent=estilos["Normal"],
        fontSize=8,
        leading=11,
        textColor=colors.HexColor("#666666")
    )

    elementos = []

    # Cabeçalho e logotipo
    logo_valido = False

    if CAMINHO_LOGO.exists():
        try:
            with PILImage.open(CAMINHO_LOGO) as imagem:
                imagem.verify()
            logo_valido = True
        except (UnidentifiedImageError, OSError):
            logo_valido = False

    if logo_valido:
        logo = Image(str(CAMINHO_LOGO), width=38 * mm, height=20 * mm)
        logo.hAlign = "CENTER"
        elementos.append(logo)
        elementos.append(Spacer(1, 5 * mm))

    elementos.append(
        Paragraph("TERMO DE ENTREGA DE MATERIAL", titulo)
    )

    elementos.append(
        Paragraph("CONTROLE DE MATERIAIS — TI", subtitulo)
    )

    elementos.append(Spacer(1, 7 * mm))

    elementos.append(
        HRFlowable(
            width="100%",
            thickness=1,
            color=colors.HexColor("#244C3A")
        )
    )

        # Identificação do material
    elementos.append(
        Paragraph("01 — IDENTIFICAÇÃO DO MATERIAL", secao)
    )

    dados_material = [
        [
            Paragraph("<b>Código EAN-13</b>", texto),
            Paragraph("<b>Descrição do material</b>", texto),
            Paragraph("<b>Quantidade</b>", texto)
        ],
        [
            Paragraph(dados_entrega["codigo_ean"], texto),
            Paragraph(dados_entrega["produto"], texto),
            Paragraph(str(dados_entrega["quantidade"]), texto)
        ]
    ]

    tabela_material = Table(
        dados_material,
        colWidths=[50 * mm, 70 * mm, 30 * mm]
    )

    tabela_material.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EAF0EC")),
        ("BOX", (0, 0), (-1, -1), 0.7, colors.HexColor("#CCCCCC")),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#DDDDDD")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 9),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
    ]))

    elementos.append(tabela_material)

    # Identificação do solicitante
    elementos.append(
        Paragraph("02 — IDENTIFICAÇÃO DO SOLICITANTE", secao)
    )

    tabela_solicitante = Table(
        [[
            Paragraph(
                f"<b>Nome:</b> {dados_entrega['solicitante']}",
                texto
            )
        ]],
        colWidths=[150 * mm]
    )

    tabela_solicitante.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F7F8F7")),
        ("BOX", (0, 0), (-1, -1), 0.7, colors.HexColor("#CCCCCC")),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 11),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 11),
    ]))

    elementos.append(tabela_solicitante)

    # Declaração
    elementos.append(
        Paragraph("03 — CONFIRMAÇÃO DA ENTREGA", secao)
    )

    elementos.append(
        Paragraph(
            "Declaro o recebimento do material identificado neste "
            "documento, conforme as informações registradas.",
            texto
        )
    )

    elementos.append(Spacer(1, 22 * mm))

    # Assinaturas lado a lado
    dados_assinaturas = [
        [
            Paragraph("<b>Solicitante</b>", texto),
            Paragraph("<b>Gestor responsável</b>", texto)
        ],
        [
            Paragraph("Assinatura", texto_pequeno),
            Paragraph("Assinatura", texto_pequeno)
        ],
        [
            Paragraph("Data: ____/____/________", texto_pequeno),
            Paragraph("Data: ____/____/________", texto_pequeno)
        ],
        [
            Paragraph("Hora: ____:____", texto_pequeno),
            Paragraph("Hora: ____:____", texto_pequeno)
        ]
    ]

    tabela_assinaturas = Table(
        dados_assinaturas,
        colWidths=[75 * mm, 75 * mm],
        rowHeights=[8 * mm, 12 * mm, 8 * mm, 8 * mm]
    )

    tabela_assinaturas.setStyle(TableStyle([
        ("LINEABOVE", (0, 1), (0, 1), 0.8, colors.HexColor("#555555")),
        ("LINEABOVE", (1, 1), (1, 1), 0.8, colors.HexColor("#555555")),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "BOTTOM"),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ]))

    elementos.append(tabela_assinaturas)

    # Data e hora de geração
    elementos.append(Spacer(1, 18 * mm))

    elementos.append(
        HRFlowable(
            width="100%",
            thickness=0.5,
            color=colors.HexColor("#CCCCCC")
        )
    )

    elementos.append(Spacer(1, 4 * mm))

    elementos.append(
        Paragraph(
            f"Documento gerado em: {agora.strftime('%d/%m/%Y')} "
            f"às {agora.strftime('%H:%M:%S')}",
            texto_pequeno
        )
    )

    # Geração do arquivo
    documento.build(elementos)

    return str(caminho_pdf)
