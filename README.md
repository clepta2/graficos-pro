# Gráficos Pro — API e SDK de gráficos SVG

API pública que gera gráficos vetoriais **SVG** a partir de parâmetros na URL
(ou JSON via `POST`), sem JavaScript no cliente: basta usar a URL como fonte de
uma imagem `<img>`. Também inclui um estúdio visual no navegador e um SDK
JavaScript (`graficos-pro.js`) no mesmo repositório.

- **Host publicado:** https://graficos-pro-api.maputo2.workers.dev
- **Saúde:** `GET /health` → `{"ok":true,"servico":"graficos-pro-api","status":"up"}`
  (confirmado com HTTP 200 em 2026-12-15)
- **Chave de API:** não é obrigatória. O uso público é só leitura/cálculo, com
  cota antiabuso por IP (ver [Limites](#limites-antiabuso)).
- **Stack:** JavaScript (módulos ES), Cloudflare Worker (`worker.js`,
  `wrangler.toml`, `compatibility_date = "2026-10-01"`), sem dependências
  declaradas no `package.json`.

## Estado publicado × código deste repositório

A versão publicada no host acima inclui uma camada antiabuso (cota por IP,
tetos de tamanho, validação de tipo/formato, escape de cores/textos no SVG,
cabeçalhos de segurança e cache) que **ainda não está sincronizada neste
repositório**: o `worker.js` daqui é o motor de gráficos base, sem essa camada
e sem a rota `/health`.

> Não publique o `worker.js` deste repositório diretamente como se fosse a
> versão em produção. A sincronização do código publicado de volta para o
> repositório é uma pendência conhecida.

## Uso rápido

Gráfico de área direto em HTML, sem JavaScript no cliente:

```html
<img
  src="https://graficos-pro-api.maputo2.workers.dev/api/grafico?tipo=area&labels=Jan,Fev,Mar,Abr&valores=30,50,45,70&tema=dark"
  width="600" height="320" alt="Gráfico de área" />
```

O mesmo gráfico via `curl` (resposta `image/svg+xml`):

```bash
curl "https://graficos-pro-api.maputo2.workers.dev/api/grafico?tipo=line&valores=35,52,48,65,78,95&labels=Jan,Fev,Mar,Abr,Mai,Jun"
```

Cálculo via `POST` com JSON (sem estado, nada é gravado):

```bash
curl -X POST "https://graficos-pro-api.maputo2.workers.dev/api/grafico" \
  -H "Content-Type: application/json" \
  -d '{"tipo":"bar","labels":["Jan","Fev","Mar"],"valores":[100,-40,70],"titulo":"Exemplo"}'
```

Catálogo de tipos, paletas, temas e customizações (JSON):

```bash
curl "https://graficos-pro-api.maputo2.workers.dev/api/grafico/tipos"
```

## Rotas

| Rota | Método | O que faz |
| --- | --- | --- |
| `/health` | `GET` | Saúde do serviço publicado (JSON). |
| `/`, `/demo`, `/estudio`, `/index.html` | `GET` | Estúdio visual (HTML), quando o navegador pede HTML e não há parâmetros de gráfico. |
| `/api/grafico` | `GET` | Gera o gráfico a partir dos parâmetros da query string. |
| `/api/grafico` | `POST` | Gera o gráfico a partir de um corpo JSON com os mesmos parâmetros. |
| `/api/grafico/tipos`, `/api/grafico/catalogo`, `/api/grafico/ajuda` | `GET` | Catálogo em JSON (tipos, paletas, temas, customizações). Também responde com `?catalogo=true` em `/api/grafico`. |

Métodos fora de `GET`/`HEAD`/`OPTIONS` e do `POST` de cálculo respondem
`405`; rota desconhecida responde `404` na versão publicada.

## Parâmetros principais

Parâmetros reais lidos pelo `worker.js` (query string no `GET`, campos do JSON
no `POST`):

| Parâmetro | Exemplo | Descrição |
| --- | --- | --- |
| `tipo` | `area` | Tipo do gráfico (padrão `area`). Ver lista abaixo. |
| `valores` (ou `dados`) | `30,50,45,70` | Valores separados por vírgula. Séries múltiplas: separar séries com `;` na query, ou usar `series`/`datasets` no JSON. |
| `labels` | `Jan,Fev,Mar,Abr` | Rótulos separados por vírgula. |
| `titulo`, `subtitulo` | `Vendas` | Textos do gráfico. |
| `tema` | `dark` | `dark` (padrão), `light` ou `transparent`. |
| `paleta` (ou `cor`) | `emerald` | `emerald` (padrão), `ocean`, `sunset`, `violet`, `neon`, `corporate`, `amber`, `rose`, `cyberpunk`, `dracula`, `nord`, `pastel`, `contrast`, `flex`, `accessible`. |
| `cores` | `#10b981,#ef4444` | Cores hexadecimais por barra/fatia/ponto. |
| `largura`/`w`, `altura`/`h` | `600`, `320` | Dimensões em px (padrões 600×320; largura limitada a 100–2400, altura a 40–2400). |
| `formato` | `svg` | `svg` (padrão), `json` (SVG + estatísticas), `datauri` ou `html`. |
| `valor`, `min`, `max`, `sufixo` | `78`, `0`, `100`, `%` | Usados por tipos de indicador, como `gauge` e `kpi_card`. |
| `candles` | — | Série OHLC para `candlestick`. |
| `prompt` | `grafico de barras de vendas` | Descrição curta interpretada por heurística local, sem IA externa; parâmetros explícitos prevalecem. Com `interpretar=true`, devolve os parâmetros inferidos em JSON. |

Customizações adicionais aceitas pelo motor (detalhes no catálogo
`/api/grafico/tipos`): `bg`, `borda`, `raio_borda`, `vidro`, `fonte`,
`tamanho_titulo`, `alinhamento_titulo`, `cor_titulo`, `cor_subtitulo`,
`rodape`, `grade`, `cor_grade`, `estilo_grade`, `rotacao_labels`,
`mostrar_valores`, `cor_valores`, `casas_decimais`, `prefixo`, `meta`,
`cor_meta`, `label_meta`, `media`, `cor_media`, `label_media`, `linhas_guia`,
`anotacoes`, `espessura_barra`, `raio_barra`, `multi_color`,
`espessura_linha`, `suave`, `pontos`, `tamanho_pontos`, `opacidade_area`,
`furo`, `destaque_fatia`, `centro_texto`, `centro_valor`, `posicao_legenda`,
`animado`, `compacto`, `moeda`, `ordenar`.

## Tipos de gráfico

O catálogo no código (`CATALOGO_GRAFICOS`) lista 38 tipos; o motor também
aceita `ticker` e vários apelidos em português (por exemplo `linha`, `rosca`,
`pizza`, `velocimetro`, `cascata`, `funil`, `mapa`).

`area`, `dashboard`, `bar`, `bar_horizontal`, `stacked_bar`, `line`, `donut`,
`pie`, `gauge`, `kpi_card`, `progress`, `waterfall`, `bullet`, `rings`,
`heatmap`, `scatter`, `treemap`, `funnel`, `mapa_brasil`, `radar`, `combo`,
`candlestick`, `step_line`, `pyramid`, `sparkline`, `lollipop`, `dumbbell`,
`waffle`, `badge`, `pareto`, `gantt`, `boxplot`, `sankey`, `calendar`,
`tornado`, `venn`, `risk_matrix`, `sunburst` — e `ticker`.

Exemplos:

```bash
# Rosca com total central
curl "https://graficos-pro-api.maputo2.workers.dev/api/grafico?tipo=donut&labels=A,B,C&valores=50,30,20"

# Velocímetro de meta
curl "https://graficos-pro-api.maputo2.workers.dev/api/grafico?tipo=gauge&valor=78&min=0&max=100&titulo=Meta"

# JSON com estatísticas em vez de SVG puro
curl "https://graficos-pro-api.maputo2.workers.dev/api/grafico?tipo=bar&valores=10,20,30&formato=json"
```

## Limites antiabuso

Na versão publicada, **sem chave obrigatória**:

- Cota de **300 tokens/minuto por IP**. Custo por requisição: SVG, catálogo e
  estúdio custam 1; `formato=json`/`html`/`datauri` custam 2; `POST` de
  cálculo custa 5.
- Chave inventada ou com prefixo conhecido **não** eleva a cota. Só uma chave
  configurada pelo dono no servidor elevaria o limite — não há chave pública
  de elevação.
- Ao exceder a cota: HTTP `429` com `Retry-After`.
- Tetos de entrada: URL até 8 KB, até 64 parâmetros, corpo do `POST` até
  32 KB (acima disso, `413`), listas até 200 itens, até 8 séries de 200,
  textos curtos. Tipo/formato inválidos respondem `400`.
- Respostas SVG/HTML levam `Content-Security-Policy: default-src 'none';
  sandbox` e `X-Content-Type-Options: nosniff`; cores e textos fora do padrão
  esperado são descartados/escapados.
- `GET` bem-sucedido pode vir do cache da borda (`ETag`/`304` suportados).

Não envie dados sensíveis nos parâmetros: eles viajam na URL e podem aparecer
em logs e caches intermediários. Use apenas valores agregados/fictícios em
exemplos públicos.

## Desenvolvimento local

Estrutura do repositório:

| Arquivo | Papel |
| --- | --- |
| `worker.js` | Motor de gráficos + handler do Worker (base; ver divergência acima). |
| `graficos-pro.js` | SDK JavaScript (`main`/`module` do `package.json`). |
| `types/index.d.ts` | Tipos do SDK. |
| `index.html` | Página/estúdio. |
| `wrangler.toml` | Configuração do Worker `graficos-pro-api`. |
| `test.js` | Testes (`npm test`). |

```bash
npm test
```

O `package.json` também declara um script de deploy com Wrangler, mas ele
publicaria o código base deste repositório — **não** a versão antiabuso que
está no ar. Não rode deploy a partir daqui sem antes sincronizar o código
publicado e revisar a configuração da conta.

## Licença

**Pendente de confirmação do dono.** O `package.json` declara `"license":
"MIT"`, mas **não há arquivo `LICENSE` na raiz do repositório**, então este
README não concede nem confirma direito de uso. A definição da licença, com o
arquivo `LICENSE` correspondente, é uma pendência do dono; este lote de
documentação não altera licença nem cria esse arquivo.
