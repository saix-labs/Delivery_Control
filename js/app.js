
document.addEventListener("DOMContentLoaded", () => {

    const campoEan = document.getElementById("codigo-ean");
    const campoProduto = document.getElementById("produto");
    const campoQuantidade = document.getElementById("quantidade");
    const campoSolicitante = document.getElementById("solicitante");
    const botaoGerar = document.getElementById("btn-gerar");

    let gerandoDocumento = false;


    // Identifica o pressionamento da tecla Enter
    function ehEnter(evento) {

        return (
            evento.key === "Enter" ||
            evento.code === "NumpadEnter" ||
            evento.keyCode === 13
        );

    }


    // Obtém e valida os dados da entrega
    function obterDadosEntrega() {

        const codigoEan = campoEan.value.trim();
        const produto = campoProduto.value.trim();
        const quantidade = campoQuantidade.value.trim();
        const solicitante = campoSolicitante.value.trim();

        if (!codigoEan) {
            alert("Informe o código de barras.");
            campoEan.focus();
            return null;
        }

        if (!produto) {
            alert("Informe o nome do produto.");
            campoProduto.focus();
            return null;
        }

        if (
            !quantidade ||
            !Number.isInteger(Number(quantidade)) ||
            Number(quantidade) < 1
        ) {
            alert("Informe uma quantidade inteira maior que zero.");
            campoQuantidade.focus();
            return null;
        }

        if (!solicitante) {
            alert("Informe o nome do solicitante.");
            campoSolicitante.focus();
            return null;
        }

        return {
            codigo_ean: codigoEan,
            produto: produto,
            quantidade: Number(quantidade),
            solicitante: solicitante
        };
    }


    // Avança para o próximo campo ao pressionar Enter
    function configurarAvanco(campoAtual, proximoCampo, mensagemErro) {

        campoAtual.addEventListener("keydown", (evento) => {

            if (!ehEnter(evento)) {
                return;
            }

            evento.preventDefault();

            if (!campoAtual.value.trim()) {
                alert(mensagemErro);
                campoAtual.focus();
                return;
            }

            proximoCampo.focus();

        });
    }


    // Primeiro campo: Código de Barras
    configurarAvanco(
        campoEan,
        campoProduto,
        "Informe o código de barras."
    );


    // Segundo campo: Nome do Produto
    configurarAvanco(
        campoProduto,
        campoQuantidade,
        "Informe o nome do produto."
    );


    // Terceiro campo: Quantidade
    campoQuantidade.addEventListener("keydown", (evento) => {

        if (!ehEnter(evento)) {
            return;
        }

        evento.preventDefault();

        const quantidade = campoQuantidade.value.trim();

        if (
            !quantidade ||
            !Number.isInteger(Number(quantidade)) ||
            Number(quantidade) < 1
        ) {
            alert("Informe uma quantidade inteira maior que zero.");
            campoQuantidade.focus();
            return;
        }

        campoSolicitante.focus();

    });


    // Quarto campo: Nome do Solicitante
    campoSolicitante.addEventListener("keydown", (evento) => {

        if (!ehEnter(evento)) {
            return;
        }

        evento.preventDefault();

        // Aciona a geração do documento
        botaoGerar.click();

    });


    // Geração do documento
    botaoGerar.addEventListener("click", async () => {

        if (gerandoDocumento) {
            return;
        }

        const dadosEntrega = obterDadosEntrega();

        if (!dadosEntrega) {
            return;
        }

        gerandoDocumento = true;
        botaoGerar.disabled = true;
        botaoAssinaturas.disabled = true;

        try {

            await gerarDocumento({ ...dadosEntrega, assinaturas });

            // Cada termo exige novas assinaturas
            definirAssinaturas(null);

        } catch (erro) {

            console.error("Erro ao gerar documento:", erro);

            alert("Não foi possível gerar o documento. Tente novamente.");

        } finally {

            gerandoDocumento = false;
            botaoGerar.disabled = false;
            botaoAssinaturas.disabled = false;

        }

    });


    // ----- Coleta de assinaturas -----

    const botaoAssinaturas = document.getElementById("btn-assinaturas");
    const checkAssinaturas = document.getElementById("check-assinaturas");
    const telaAssinatura = document.getElementById("tela-assinatura");
    const tituloAssinatura = document.getElementById("titulo-assinatura");
    const avisoAssinatura = document.getElementById("aviso-assinatura");
    const canvas = document.getElementById("canvas-assinatura");
    const contexto = canvas.getContext("2d");

    let assinaturas = null;          // par confirmado, mantido só em memória
    let assinaturaSolicitante = null; // guardada entre a 1ª e a 2ª etapa
    let tracos = [];                  // cada traço é uma lista de pontos
    let ponteiroAtivo = null;
    let larguraCanvas = 0;
    let alturaCanvas = 0;

    function definirAssinaturas(valor) {
        assinaturas = valor;
        checkAssinaturas.hidden = !valor;
    }

    function desenhar(destino, deslocamentoX = 0, deslocamentoY = 0) {

        destino.strokeStyle = destino.fillStyle = "#10243A";
        destino.lineWidth = 2.5;
        destino.lineCap = destino.lineJoin = "round";

        tracos.forEach((traco) => {

            destino.beginPath();

            if (traco.length === 1) {
                destino.arc(traco[0].x - deslocamentoX, traco[0].y - deslocamentoY, 1.25, 0, Math.PI * 2);
                destino.fill();
                return;
            }

            traco.forEach((ponto) => destino.lineTo(ponto.x - deslocamentoX, ponto.y - deslocamentoY));
            destino.stroke();

        });
    }

    function redesenhar() {
        contexto.clearRect(0, 0, larguraCanvas, alturaCanvas);
        desenhar(contexto);
    }

    // Ajusta a resolução ao tamanho na tela, preservando o traço (ex.: ao girar o celular)
    function ajustarCanvas() {

        const largura = canvas.clientWidth;
        const altura = canvas.clientHeight;

        if (!largura || !altura) {
            return;
        }

        if (larguraCanvas) {
            const escala = Math.min(1, largura / larguraCanvas, altura / alturaCanvas);
            tracos.forEach((traco) => traco.forEach((ponto) => {
                ponto.x *= escala;
                ponto.y *= escala;
            }));
        }

        larguraCanvas = largura;
        alturaCanvas = altura;

        const densidade = window.devicePixelRatio || 1;
        canvas.width = largura * densidade;
        canvas.height = altura * densidade;
        contexto.setTransform(densidade, 0, 0, densidade, 0, 0);
        redesenhar();
    }

    function limparTela() {
        tracos = [];
        ponteiroAtivo = null;
        avisoAssinatura.textContent = "Assine no espaço abaixo.";
        redesenhar();
    }

    // Recorta a assinatura para aproveitar melhor o espaço no PDF
    function exportarAssinatura() {

        const pontos = tracos.flat();
        const xs = pontos.map((ponto) => ponto.x);
        const ys = pontos.map((ponto) => ponto.y);

        const x = Math.min(...xs) - 4;
        const y = Math.min(...ys) - 4;

        const recorte = document.createElement("canvas");
        recorte.width = (Math.max(...xs) - x + 4) * 2;
        recorte.height = (Math.max(...ys) - y + 4) * 2;

        const contextoRecorte = recorte.getContext("2d");
        contextoRecorte.scale(2, 2);
        desenhar(contextoRecorte, x, y);

        return recorte.toDataURL("image/png");
    }

    function posicao(evento) {
        const area = canvas.getBoundingClientRect();
        return {
            x: evento.clientX - area.left - canvas.clientLeft,
            y: evento.clientY - area.top - canvas.clientTop
        };
    }

    // Pointer Events atendem mouse, toque e caneta
    canvas.addEventListener("pointerdown", (evento) => {

        if (ponteiroAtivo !== null || evento.button !== 0) {
            return;
        }

        evento.preventDefault();
        ponteiroAtivo = evento.pointerId;
        canvas.setPointerCapture(ponteiroAtivo);
        tracos.push([posicao(evento)]);
        redesenhar();

    });

    canvas.addEventListener("pointermove", (evento) => {

        if (evento.pointerId !== ponteiroAtivo) {
            return;
        }

        tracos[tracos.length - 1].push(posicao(evento));
        redesenhar();

    });

    ["pointerup", "pointercancel", "lostpointercapture"].forEach((tipo) => {
        canvas.addEventListener(tipo, (evento) => {
            if (evento.pointerId === ponteiroAtivo) {
                ponteiroAtivo = null;
            }
        });
    });

    new ResizeObserver(ajustarCanvas).observe(canvas);

    botaoAssinaturas.addEventListener("click", () => {
        assinaturaSolicitante = null;
        tituloAssinatura.textContent = "Assinatura do solicitante";
        telaAssinatura.showModal();
        ajustarCanvas();
        limparTela();
    });

    document.getElementById("btn-voltar").addEventListener("click", () => telaAssinatura.close());

    document.getElementById("btn-refazer").addEventListener("click", limparTela);

    document.getElementById("btn-confirmar").addEventListener("click", () => {

        // Exige um traço mínimo, não apenas um toque acidental
        if (tracos.flat().length < 5) {
            avisoAssinatura.textContent = "Faça a assinatura antes de confirmar.";
            return;
        }

        if (!assinaturaSolicitante) {
            assinaturaSolicitante = exportarAssinatura();
            tituloAssinatura.textContent = "Assinatura do gestor";
            limparTela();
            return;
        }

        definirAssinaturas({
            solicitante: assinaturaSolicitante,
            gestor: exportarAssinatura()
        });
        telaAssinatura.close();

    });

    // Se os dados da entrega mudarem, as assinaturas precisam ser refeitas
    [campoEan, campoProduto, campoQuantidade, campoSolicitante].forEach((campo) => {
        campo.addEventListener("input", () => definirAssinaturas(null));
    });


    // Coloca o cursor automaticamente no primeiro campo
    requestAnimationFrame(() => {
        campoEan.focus({ preventScroll: true });
    });

});
