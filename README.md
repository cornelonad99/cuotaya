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
O PIN de usuários só organiza o uso: não protege os dados de quem tem acesso ao aparelho. O respaldo contém os dados dos clientes e os PIN sem cifrar.
Se a memória do navegador encher, a operação é cancelada por inteiro e o app avisa; nada é gravado pela metade.
As bibliotecas de PDF (jsPDF 2.5.1) e Excel (SheetJS 0.18.5) ficam em `lib/`.
