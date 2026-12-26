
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

        try {

            await gerarDocumento(dadosEntrega);

        } catch (erro) {

            console.error("Erro ao gerar documento:", erro);

            alert("Não foi possível gerar o documento. Tente novamente.");

        } finally {

            gerandoDocumento = false;
            botaoGerar.disabled = false;

        }

    });


    // Coloca o cursor automaticamente no primeiro campo
    requestAnimationFrame(() => {
        campoEan.focus({ preventScroll: true });
    });

});
