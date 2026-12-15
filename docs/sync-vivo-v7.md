# Sincronização com o Worker vivo v7 (antiabuso)

Data da conferência: 2026-12-15. Lote pequeno, só sincronização de código
já publicado de volta para o repo. **Sem deploy e sem merge nesta frente**:
o Worker em produção não foi tocado (Cloudflare só leitura).

## O que este lote faz

- `worker.js`: cópia exata do código vivo da versão v7
  (`4701ae23-ee34-448e-bbc3-5bafdf00d618`, deployment
  `100b630e-6a03-4d20-8f23-3848e96eea4d` a 100%, host
  `graficos-pro-api.maputo2.workers.dev`), baixado pela API da Cloudflare
  (conta maputo2) e conferido por hash:
  - vivo/commit: 241.370 bytes, sha256
    `99a97f560d78807025e2232df8e2d77e07ac2ed17c3c0720ed613a2db5f2825b`
  - `main` anterior (`bf3adaa7c2e481a4bbee12ee15c92e8f7adc129b`):
    228.567 bytes, sha256
    `b7446e6ff1770abf2ad6e3f58ba0bc2bb8b6c917d5ff3c9c2e99bc8de2e24bec`
- Diff contra a `main`: **+302/−57 linhas, 3 hunks**, num arquivo só:
  1. o handler antigo vira `handleRequestCore`;
  2. sai o bloco antigo de rate limit por prefixo de chave
     (`gra_live_`/`gra_pro_`/`gra_master_`/`pnt_live_` elevavam sem
     conferir secret) e o SVG/JSON de 429 com link da marca antiga;
  3. entra o wrapper antiabuso no fim do arquivo: cota 300 tokens/min/IP
     (custos 1/2/5), chave falsa/prefixo não eleva (só secret
     `env.API_KEY`/`env.PRO_KEY` igual, em tempo constante), cache de
     borda para GET 200, métodos GET/HEAD/OPTIONS + POST de cálculo
     (resto 405), tetos de URL/parâmetros/corpo/arrays/textos, whitelist
     de cores/fonte (fecha injeção em atributo/style do SVG), CSP
     `default-src 'none'; sandbox` em SVG/HTML, `/health` mínimo e 404
     para rota fora da lista.
- O header do arquivo (primeiras 28 linhas) já era idêntico entre a
  `main` e o vivo, então a cópia exata preserva o padrão do repo; não há
  header de licença no `worker.js` da `main` para preservar.
- Este arquivo (`docs/sync-vivo-v7.md`) registra as divergências abaixo.
  Nada mais muda: `wrangler.toml`, `package.json`, `README.md` e o resto
  do repo ficam como estão neste lote.

## Divergências declaradas (não corrigidas neste lote)

1. **`wrangler.toml` × vivo (bindings/observability).** Os 6 bindings
   vivos são todos `plain_text` (`API_VERSION`, `DOCS_URL`,
   `ENVIRONMENT`, `GITHUB_REPO`, `SERVICE_NAME`, `TOTAL_CHART_TYPES`) e
   os valores batem com o `[vars]` do `wrangler.toml`;
   `compatibility_date = "2026-10-01"` e `workers_dev = true` também
   batem (subdomain workers.dev habilitado, previews habilitados).
   **Mas** o `[observability]` do repo só tem `enabled = true`, enquanto
   o vivo tem `redact_query_string = true`, logs habilitados com
   persistência e invocation logs, traces desabilitados e
   `head_sampling_rate = 1`. Publicar a partir do `wrangler.toml` atual
   pode derrubar o `redact_query_string` e o restante da observability.
   Não fazer deploy do repo até um lote separado alinhar o
   `wrangler.toml` com o vivo (ou confirmar o comportamento do deploy).
2. **Sem secret de elevação no vivo.** Não há binding secret
   `API_KEY`/`PRO_KEY` na versão v7 (só os 6 `plain_text` acima), então
   hoje ninguém eleva a cota — é o comportamento esperado do wrapper.
   Se um dia o dono configurar esses secrets, é fora do repo; valor de
   secret nunca entra em commit.
3. **Workers Builds desconhecido.** A v7 foi publicada via API
   (`source = api`; versões anteriores via `wrangler`). Não há evidência
   de deploy automático GitHub → Cloudflare neste repo: não assumir que
   merge de PR publica, nem que PR draft gera preview. Confirmar no
   painel antes de contar com isso.
4. **Ordem/conflito com o PR #1 (README).** O PR #1
   (`docs/readme-graficos-lote01`, só `README.md`) e este lote partem da
   mesma `main` e não tocam nos mesmos arquivos, então não há conflito
   de merge esperado e a ordem é livre. Porém o texto do PR #1 afirma
   que a camada antiabuso "ainda não está sincronizada neste repo": se
   este lote mergear primeiro, aquela frase fica desatualizada e o
   README precisa de ajuste; se o PR #1 mergear primeiro, a frase fica
   correta até este lote entrar. Decisão de ordem é do dono/orquestrador.
5. **Licença pendente.** `package.json` declara `"license": "MIT"`, mas
   não há arquivo `LICENSE` na raiz. Este lote não cria `LICENSE` nem
   altera `package.json`; a confirmação é do dono.
6. **Marca antiga residual no código.** O sync não introduz nenhuma
   ocorrência nova (0 nas linhas adicionadas; as linhas removidas tiram
   4), mas o núcleo herdado da `main` ainda tem 21 ocorrências de
   "Ponte" (estúdio/HTML embutido, rodapés e 3 links
   `ponte.ozpro.com.br`), iguais no vivo e na `main`. Limpar isso é lote
   separado e mudaria o código em relação ao vivo — não foi feito aqui
   para a cópia continuar exata.

## Validação (sem smoke pesado em produção)

- Cloudflare só leitura: deployment v7 a 100%, bindings por nome/tipo,
  `redact_query_string = true`, subdomain habilitado. Nenhuma escrita,
  nenhum deploy.
- Scan nos arquivos do commit: nenhum segredo literal (chave privada,
  token GitHub/AWS, `Bearer` literal, atribuição de
  api_key/secret/password/token, `gra_live_`/`pnt_live_` com valor) —
  só referências a `env.API_KEY`/`env.PRO_KEY`. "Ponte": ver item 6.
- `node --check` no `worker.js` do commit: OK.
- Harness sintético local, stubado e sem rede (env vazio, sem cache),
  14/14: `GET /health` 200 com corpo mínimo; chave falsa
  (`x-api-key`/`Bearer` com prefixo antigo) mantém
  `X-RateLimit-Limit: 300`; 60 POST (custo 5) passam e o 61º retorna
  429 mesmo com chave falsa; `DELETE` e `POST /health` retornam 405;
  título `<script>alert(1)</script>` sai escapado no SVG, cor com
  injeção de atributo (`onload`) não entra, e o SVG leva CSP sandbox.
- Produção: nenhum smoke novo nesta frente; vale o health já conhecido
  (`GET /health` → 200, conferido na frente do README em 2026-12-15).

## Rollback

Fechar o PR draft sem merge e apagar a branch `sync/vivo-v7`. Produção
não muda em nenhum cenário deste lote, porque nada foi publicado.
