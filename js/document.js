
async function gerarDocumento(dadosEntrega) {

    // Configurações do documento
    const { jsPDF } = window.jspdf;

    const documento = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    const larguraPagina = 210;
    const margemEsquerda = 22;
    const margemDireita = 22;
    const larguraUtil = larguraPagina - margemEsquerda - margemDireita;

    const verde = [36, 76, 58];
    const cinza = [102, 102, 102];

    // Data e hora local da máquina
    const agora = new Date();

    const data = agora.toLocaleDateString("pt-BR");
    const hora = agora.toLocaleTimeString("pt-BR", {
        hour12: false
    });

    // Tenta carregar o logotipo
    async function carregarLogo() {

        try {
            const resposta = await fetch("assets/company_logo.png");

            if (!resposta.ok) {
                return null;
            }

            const arquivo = await resposta.blob();

            if (!arquivo.size) {
                return null;
            }

            return await new Promise((resolve, reject) => {

                const leitor = new FileReader();

                leitor.onload = () => resolve(leitor.result);
                leitor.onerror = reject;

                leitor.readAsDataURL(arquivo);

            });

        } catch (erro) {
            console.warn("Logotipo não disponível:", erro);
            return null;
        }
    }

    // Configuração dos textos
    documento.setTextColor(0, 0, 0);

    // Cabeçalho e logotipo
    const logo = await carregarLogo();

    let posicaoY = 18;

    if (logo) {

        try {

            const propriedades = documento.getImageProperties(logo);

            const larguraMaxima = 38;
            const alturaMaxima = 20;

            const proporcao = Math.min(
                larguraMaxima / propriedades.width,
                alturaMaxima / propriedades.height
            );

            const larguraLogo = propriedades.width * proporcao;
            const alturaLogo = propriedades.height * proporcao;

            documento.addImage(
                logo,
                "PNG",
                (larguraPagina - larguraLogo) / 2,
                posicaoY,
                larguraLogo,
                alturaLogo
            );

            posicaoY += alturaLogo + 5;

        } catch (erro) {
            console.warn("Não foi possível inserir o logotipo:", erro);
        }
    }

    // Título
    documento.setFont("helvetica", "bold");
    documento.setFontSize(16);
    documento.setTextColor(...verde);

    documento.text(
        "TERMO DE ENTREGA DE MATERIAL",
        larguraPagina / 2,
        posicaoY + 5,
        { align: "center" }
    );

    posicaoY += 11;

    // Subtítulo
    documento.setFont("helvetica", "normal");
    documento.setFontSize(9);
    documento.setTextColor(...cinza);

    documento.text(
        "CONTROLE DE MATERIAIS — TI",
        larguraPagina / 2,
        posicaoY + 3,
        { align: "center" }
    );

    posicaoY += 10;

    // Linha horizontal
    documento.setDrawColor(...verde);
    documento.setLineWidth(0.35);

    documento.line(
        margemEsquerda,
        posicaoY,
        larguraPagina - margemDireita,
        posicaoY
    );

    posicaoY += 10;

        // 01 - Identificação do material
    function adicionarSecao(titulo) {

        documento.setFont("helvetica", "bold");
        documento.setFontSize(10);
        documento.setTextColor(...verde);

        documento.text(titulo, margemEsquerda, posicaoY);

        posicaoY += 7;
    }

    adicionarSecao("01 — IDENTIFICAÇÃO DO MATERIAL");

    documento.autoTable({

        startY: posicaoY,

        margin: {
            left: margemEsquerda,
            right: margemDireita
        },

        tableWidth: 150,

        head: [
            ["Código de barras", "Descrição do material", "Quantidade"]
        ],

        body: [
            [
                dadosEntrega.codigo_ean,
                dadosEntrega.produto,
                dadosEntrega.quantidade
            ]
        ],

        columnStyles: {
            0: { cellWidth: 45 },
            1: { cellWidth: 65 },
            2: { cellWidth: 40, halign: "center" }
        },

        styles: {
            font: "helvetica",
            fontSize: 10,
            textColor: [0, 0, 0],
            cellPadding: 3,
            valign: "middle",
            lineColor: [221, 221, 221],
            lineWidth: 0.2
        },

        headStyles: {
            fillColor: [234, 240, 236],
            textColor: [0, 0, 0],
            fontStyle: "bold"
        },

        bodyStyles: {
            fillColor: [255, 255, 255]
        },

        theme: "grid"
    });

    posicaoY = documento.lastAutoTable.finalY + 10;

    // 02 - Identificação do solicitante
    adicionarSecao("02 — IDENTIFICAÇÃO DO SOLICITANTE");

    documento.autoTable({

        startY: posicaoY,

        margin: {
            left: margemEsquerda,
            right: margemDireita
        },

        tableWidth: 150,

        body: [
            [
                {
                    content: dadosEntrega.solicitante,
                    styles: {
                        fontStyle: "normal"
                    }
                }
            ]
        ],

        styles: {
            font: "helvetica",
            fontSize: 10,
            textColor: [0, 0, 0],
            cellPadding: {
                top: 4,
                bottom: 4,
                left: 3,
                right: 3
            },
            lineColor: [204, 204, 204],
            lineWidth: 0.2
        },

        bodyStyles: {
            fillColor: [247, 248, 247]
        },

        theme: "grid"
    });

    posicaoY = documento.lastAutoTable.finalY + 10;

    // 03 - Confirmação da entrega
    adicionarSecao("03 — CONFIRMAÇÃO DA ENTREGA");

    documento.setFont("helvetica", "normal");
    documento.setFontSize(10);
    documento.setTextColor(0, 0, 0);

    const declaracao =
        "Declaro o recebimento do material identificado neste " +
        "documento, conforme as informações registradas.";

    const linhasDeclaracao = documento.splitTextToSize(
        declaracao,
        larguraUtil
    );

    documento.text(
        linhasDeclaracao,
        margemEsquerda,
        posicaoY
    );

    posicaoY += 22 + (linhasDeclaracao.length - 1) * 5;

    // Assinaturas lado a lado
    const larguraColuna = 75;
    const inicioAssinaturas = margemEsquerda;

    const centroSolicitante =
        inicioAssinaturas + larguraColuna / 2;

    const centroGestor =
        inicioAssinaturas + larguraColuna + larguraColuna / 2;

    // Títulos das assinaturas
    documento.setFont("helvetica", "bold");
    documento.setFontSize(10);
    documento.setTextColor(0, 0, 0);

    documento.text(
        "Solicitante",
        centroSolicitante,
        posicaoY,
        { align: "center" }
    );

    documento.text(
        "Gestor responsável",
        centroGestor,
        posicaoY,
        { align: "center" }
    );

    const assinaturas = dadosEntrega.assinaturas;

    // Mais altura quando há assinaturas digitais
    posicaoY += assinaturas ? 20 : 12;

    // Imagens das assinaturas, centralizadas sobre cada linha
    function inserirAssinatura(imagem, centro) {

        const propriedades = documento.getImageProperties(imagem);

        const proporcao = Math.min(
            (larguraColuna - 16) / propriedades.width,
            17 / propriedades.height
        );

        const largura = propriedades.width * proporcao;
        const altura = propriedades.height * proporcao;

        documento.addImage(
            imagem,
            "PNG",
            centro - largura / 2,
            posicaoY - altura - 0.5,
            largura,
            altura
        );
    }

    if (assinaturas) {
        inserirAssinatura(assinaturas.solicitante, centroSolicitante);
        inserirAssinatura(assinaturas.gestor, centroGestor);
    }

    // Linhas para assinatura
    documento.setDrawColor(85, 85, 85);
    documento.setLineWidth(0.3);

    documento.line(
        inicioAssinaturas + 8,
        posicaoY,
        inicioAssinaturas + larguraColuna - 8,
        posicaoY
    );

    documento.line(
        inicioAssinaturas + larguraColuna + 8,
        posicaoY,
        inicioAssinaturas + larguraColuna * 2 - 8,
        posicaoY
    );

    posicaoY += 5;

    documento.setFont("helvetica", "normal");
    documento.setFontSize(8);
    documento.setTextColor(...cinza);

    documento.text(
        "Assinatura",
        centroSolicitante,
        posicaoY,
        { align: "center" }
    );

    documento.text(
        "Assinatura",
        centroGestor,
        posicaoY,
        { align: "center" }
    );

    posicaoY += 8;

    // Data e hora de geração
    posicaoY += 18;

    documento.setDrawColor(204, 204, 204);
    documento.setLineWidth(0.2);

    documento.line(
        margemEsquerda,
        posicaoY,
        larguraPagina - margemDireita,
        posicaoY
    );

    posicaoY += 8;

    documento.setFont("helvetica", "normal");
    documento.setFontSize(8);
    documento.setTextColor(...cinza);

    documento.text(
        `Documento gerado em: ${data} às ${hora}`,
        margemEsquerda,
        posicaoY
    );

    // Nome do arquivo: PRIMEIRONOME_INICIALDOSOBRENOME_DD_MM_AAAA
    const partesNome = dadosEntrega.solicitante
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")     // remove acentos
        .toUpperCase()
        .replace(/[^A-Z0-9\s]/g, "")          // remove caracteres especiais
        .split(/\s+/)
        .filter(Boolean);

    const primeiroNome = partesNome[0] || "ENTREGA";

    // Inicial do último sobrenome, ignorando sufixos como "Junior" ou "Neto"
    const sobrenomes = partesNome
        .slice(1)
        .filter((parte) => !["JUNIOR", "JR", "FILHO", "NETO", "SOBRINHO"].includes(parte));

    const inicial = sobrenomes.length ? sobrenomes[sobrenomes.length - 1][0] : "";

    const dia = String(agora.getDate()).padStart(2, "0");
    const mes = String(agora.getMonth() + 1).padStart(2, "0");

    const nomeArquivo = [primeiroNome, inicial, dia, mes, agora.getFullYear()]
        .filter(Boolean)
        .join("_") + ".pdf";

    // Download no próprio navegador
    documento.save(nomeArquivo);

}
