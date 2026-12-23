
from datetime import datetime
from zoneinfo import ZoneInfo


def obter_data_hora():
    """Captura a data e a hora atuais de Brasília."""

    agora = datetime.now(ZoneInfo("America/Sao_Paulo"))

    return {
        "data": agora.strftime("%d/%m/%Y"),
        "hora": agora.strftime("%H:%M:%S")
    }


def registrar_assinatura_solicitante():
    """Registra o momento da assinatura do solicitante."""
    return obter_data_hora()


def registrar_assinatura_gestor():
    """Registra o momento da assinatura do gestor."""
    return obter_data_hora()


def registrar_geracao_documento():
    """Registra o momento da geração do documento final."""
    return obter_data_hora()
