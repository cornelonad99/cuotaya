# CuotaYa Pierre: notas para o Claude Code

## Arquivos (carregados nesta ordem pelo index.html)
- icons.js: ícones
- core.js: dados, formatos, armazenamento (db do Claude ou localStorage), formulários
- calc.js: regras de juros, mora, pagamentos
- ui.js: componentes de tela
- views.js: navegação, contratos, clientes, pagamentos
- shop.js: novo contrato (por etapas), loja e aluguel
- screens.js: Panel, Caja, listas, finanças, configurações
- admin.js: cobradores, lembretes, equipe, eventos, inicialização, dados de exemplo
- fold.js: blocos recolhíveis (todas as telas menos o Panel)
- lib/: bibliotecas de PDF e Excel, cópias sem alteração (carregadas antes dos demais)
- style.css: tema Pierre, claro e escuro

## Decisões do dono
- Telas pouco carregadas, um assunto por vez; o Panel mostra tudo.
- Intervalo semanal: primeiro vencimento automático, 7 dias após a data do contrato.
- Mora padrão: 0,4% ao dia (12% em 30 dias).
- Valores com separador de milhar enquanto se digita.
- Sem zoom e sem deslocamento lateral.
- Tudo o que for retirado do app entra em ITENS-RETIRADOS.md, com o código para recolocar.
- Ganância = interés e mora recebidos menos custos e contas pagas (função profitOf), igual no Panel, em Finanzas e no PDF.
- Só cargos com acesso a Contratos podem editar, renegociar, reverter ou eliminar.

## Regras de trabalho
- Antes de mudar qualquer coisa, ler CLAUDE.md, README.md e ITENS-RETIRADOS.md e resumir o que entendeu.
- Falar com o dono em português; a interface do app continua em espanhol.
- HTML, CSS e JavaScript puro, sem build.
- O Netlify publica este repositório em https://cuotaya-ecmu.netlify.app.
- Os dados ficam no navegador (localStorage). O dono não quer login.
- Não mudar o formato dos dados salvos, para não perder cadastros numa atualização.
- Nunca colocar dados de clientes, senhas ou chaves no repositório.
