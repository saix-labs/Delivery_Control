# Delivery Control | Controle de Entregas

Sistema web para registro e documentação da entrega de materiais da área de Tecnologia da Informação (TI).

A aplicação permite registrar as informações de uma entrega e gerar automaticamente um documento PDF de comprovação, facilitando a organização e o controle dos materiais disponibilizados.

## Acesso ao sistema

**[Acessar o Delivery Control](https://saix-labs.github.io/Delivery_Control/)**

## Funcionalidades

- **Leitura de código de barras:** captura do código EAN por meio de leitores USB.
- **Registro de materiais:** preenchimento manual da descrição do material.
- **Identificação do solicitante:** registro do nome do colaborador que recebe o material.
- **Geração de documentos:** criação automática do termo de entrega em PDF.
- **Download do documento:** possibilidade de baixar o arquivo gerado diretamente pelo navegador.
- **Identidade visual:** utilização de logotipo institucional no documento.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura da aplicação |
| CSS3 | Estilização e interface |
| JavaScript | Lógica e funcionalidades |
| jsPDF | Geração de documentos PDF |
| jsPDF-AutoTable | Organização de tabelas no PDF |
| GitHub Pages | Hospedagem da aplicação |

## Estrutura do projeto

```text
Delivery_Control/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   ├── app.js
│   └── document.js
│
├── assets/
│   └── company_logo.png
│
├── README.md
└── .gitignore
```

## Como utilizar

1. Acesse a aplicação pelo navegador.
2. Leia o código de barras do material utilizando o leitor USB ou informe o código manualmente.
3. Preencha a descrição do material.
4. Informe o nome do solicitante.
5. Clique em **Gerar termo de entrega**.
6. Faça o download do documento PDF gerado.

## Funcionamento

A aplicação utiliza tecnologias executadas diretamente no navegador.

As informações preenchidas são processadas localmente pelo JavaScript para gerar o documento PDF, sem necessidade de um servidor próprio para processar os dados da entrega.

## Hospedagem

O projeto utiliza o GitHub Pages para disponibilizar a aplicação pela internet.

As atualizações publicadas na branch principal (`main`) são utilizadas no processo de implantação do site.

## Projeto

**Delivery Control**  
Desenvolvido para auxiliar as atividades de registro e controle de entregas de materiais da área de Tecnologia da Informação.