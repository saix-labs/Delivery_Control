
document.addEventListener("DOMContentLoaded", () => {

    const campoEan = document.getElementById("codigo-ean");
    const campoProduto = document.getElementById("produto");
    const campoSolicitante = document.getElementById("solicitante");
    const botaoGerar = document.getElementById("btn-gerar");


    function obterDadosEntrega() {

        const codigoEan = campoEan.value.trim();
        const produto = campoProduto.value.trim();
        const solicitante = campoSolicitante.value.trim();

        if (!codigoEan) {
            alert("Informe o código EAN-13.");
            campoEan.focus();
            return null;
        }

        if (!produto) {
            alert("Informe a descrição do material.");
            campoProduto.focus();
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
            solicitante: solicitante
        };
    }


    botaoGerar.addEventListener("click", () => {

        const dadosEntrega = obterDadosEntrega();

        if (!dadosEntrega) {
            return;
        }

        gerarDocumento(dadosEntrega);

    });

});
