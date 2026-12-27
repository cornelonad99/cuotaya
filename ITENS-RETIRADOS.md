# Itens retirados do aplicativo

| Nº | Data | O que foi retirado | Onde ficava | Como recuperar |
|----|------|--------------------|-------------|----------------|
| 1 | 27/12/2026 | Zoom e movimento lateral da tela | App inteiro | Em index.html, tirar `maximum-scale=1,user-scalable=no` e o script de `gesturestart`; em style.css, tirar o bloco "Sin zoom ni desplazamiento lateral" |
| 2 | 27/12/2026 | Cartão "Cobro promedio por mes" | Panel (screens.js, V.home) | Colar o código abaixo antes de "Capital ya devuelto" e tirar o `,'wide'` desse cartão |

```js
${small('finance','Cobro promedio por mes',money(sum(e.got,v=>v)/6))}
```
