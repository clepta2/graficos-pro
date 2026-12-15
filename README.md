# Graficos Pro — SDK & API de Gráficos SVG no Cloudflare Workers

[![CI](https://github.com/clepta2/graficos-pro/actions/workflows/ci.yml/badge.svg)](https://github.com/clepta2/graficos-pro/actions/workflows/ci.yml)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-yellow.svg)](#)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-orange.svg)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.0.0-informational.svg)](package.json)

Motor de **39 tipos de gráficos vetoriais SVG e cards KPI executados na borda Cloudflare Edge Anycast** com animações CSS nativas e zero dependências.

---

## 📊 39 Tipos de Gráficos Nativos Suportados

1. **Área com Gradiente** (`area`)
2. **Colunas / Barras Verticais** (`bar` / `column`)
3. **Barras Horizontais** (`bar_horizontal`)
4. **Barras Empilhadas** (`stacked_bar`)
5. **Linha Suave Bézier** (`line`)
6. **Linha em Degraus** (`step_line`)
7. **Rosca com Total** (`donut`)
8. **Pizza Proporcional** (`pie`)
9. **Velocímetro de Meta** (`gauge`)
10. **Barra de Progresso** (`progress`)
11. **Metas Radiais Circulares** (`radial_bar`)
12. **Treemap em Blocos** (`treemap`)
13. **Dispersão / Bolhas** (`scatter`)
14. **Performance Bullet / OKR** (`bullet`)
15. **Pirulito Minimalista** (`lollipop`)
16. **Hálteres Antes vs Depois** (`dumbbell`)
17. **Grade Waffle 100%** (`waffle`)
18. **Pirâmide Demográfica** (`pyramid`)
19. **Card Executivo KPI** (`card` / `kpi_card`)
20. **Demonstrativo DRE Cascata** (`waterfall`)
21. **Mapa de Calor** (`heatmap`)
22. **Radar Multidimensional** (`radar` / `spider`)
23. **Misto Barras + Linha** (`combo`)
24. **Candlestick de Mercado** (`candlestick` / `ohlc`)
25. **Sparkline Inline** (`sparkline`)
26. **Funil de Vendas** (`funnel`)
27. **Mapa do Brasil (27 UFs)** (`mapa_brasil`)
28. **Badge Shields.io** (`badge`)
29. **Matriz de Riscos 5x5** (`risk_matrix`)
30. **Solar Hierárquico** (`sunburst`)
31. **Dashboard Executivo 2x2** (`dashboard`)
32. **Live Ticker com Beacon Pulsante** (`ticker`)
33. **Análise de Pareto 80/20** (`pareto`)
34. **Cronograma de Sprints Gantt** (`gantt`)
35. **Box Plot de Caixas e Quartis** (`boxplot`)
36. **Diagrama de Fluxo Sankey** (`sankey`)
37. **Calendário Anual de Atividade** (`calendar`)
38. **Gráfico de Sensibilidade Tornado** (`tornado`)
39. **Diagrama de Venn de Conjuntos** (`venn`)

---

## 🚀 Uso Direto em HTML (Zero JS no Cliente)

```html
<!-- Gráfico de área renderizado pelo Worker -->
<img src="https://graficos-pro-api.maputo2.workers.dev/api/grafico?tipo=area&labels=Jan,Fev,Mar,Abr&valores=30,50,45,70&tema=dark" width="600" height="320" alt="Gráfico" />
```

---

## 🛡️ Acesso e antiabuso

- Leitura pública **sem chave obrigatória**: `GET https://graficos-pro-api.maputo2.workers.dev/api/grafico?tipo=area&labels=Jan,Fev&valores=30,50`
- Proteção antiabuso no Cloudflare: limite por IP, cache de borda nas leituras e métodos de escrita (`PUT`/`DELETE`) respondem `405`.
- Chave falsa não eleva limite. Não há rota `ponte.ozpro.com.br`.

---

## 🧪 Testes Unitários

```bash
npm test
```

Licença **MIT** &copy; 2026 Clepta Tech.
