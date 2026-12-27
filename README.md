# CuotaYa Pierre

App de crediário (empréstimos e vendas em parcelas). Interface em espanhol, moedas: guarani, real e dólar.
HTML, CSS e JavaScript puro, sem etapa de build.

## Rodar
Abra `index.html` no navegador, ou sirva a pasta: `python3 -m http.server`.
Para publicar no GitHub Pages: envie os arquivos para a raiz do repositório e ative o Pages.

## Dados
Este pacote não contém registros. Fora do Claude, o app salva tudo no `localStorage` do navegador
(só naquele aparelho; limpar o navegador apaga os dados).
Anexos de documentos só funcionam dentro do Claude.
O PIN de usuários não protege os dados: antes de usar com clientes reais, é preciso login e banco de dados de verdade.
