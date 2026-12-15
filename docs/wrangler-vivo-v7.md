# wrangler.toml equivalente ao Worker vivo v7

Conferência em 2026-12-15, só leitura (Cloudflare conta maputo2 e GitHub).
**Sem deploy e sem merge neste lote.** O Worker em produção não foi tocado.

## Vivo conferido

- Worker `graficos-pro-api`, host `graficos-pro-api.maputo2.workers.dev`.
- Versão v7 `4701ae23-ee34-448e-bbc3-5bafdf00d618`, deployment
  `100b630e-6a03-4d20-8f23-3848e96eea4d` a 100%.
- `compatibility_date = "2026-10-01"`, `compatibility_flags = []`,
  `usage_model = standard` (padrão atual, sem chave própria no wrangler),
  `logpush = false`, sem placement, sem tail consumers, sem tags.
- Bindings: só 6 `plain_text` (`API_VERSION`, `DOCS_URL`, `ENVIRONMENT`,
  `GITHUB_REPO`, `SERVICE_NAME`, `TOTAL_CHART_TYPES`), valores iguais aos
  do `[vars]` declarado. Sem secret, sem KV, R2, D1, Durable Object, queue
  ou service binding — nada disso foi inventado no `wrangler.toml`.
- Observability: `enabled = true`, `head_sampling_rate = 1`,
  `redact_query_string = true`; logs habilitados com persistência e
  invocation logs; traces desabilitados com persistência e
  `head_sampling_rate = 1`.
- workers.dev habilitado e previews habilitados; sem custom domain, sem
  rota de zona e sem cron/schedule.

## O que este lote declara

- `wrangler.toml`: completa o `[observability]` que na `main` só tinha
  `enabled = true` (publicar daquele arquivo poderia derrubar o
  `redact_query_string` e o restante da observability) e declara
  explicitamente `compatibility_flags = []`, `preview_urls = true` e
  `logpush = false`, iguais ao vivo. Nome, `main`, compatibility date,
  `workers_dev` e os 6 `[vars]` já batiam e não mudam de valor.
- Este documento: divergências, ordem de merge e checklist.

## Divergências e pendências (não resolvidas aqui)

1. **Workers Builds desconhecido.** A v7 entrou via API; não assumir
   deploy automático de PR/merge nem publicar do repo antes de confirmar
   Builds/CI e a equivalência completa.
2. **Versão do wrangler não fixada.** O `package.json` não declara
   dependência do wrangler (só o script `deploy`). Confirmar, antes de
   qualquer deploy, que a versão usada aceita
   `observability.redact_query_string` e os blocos
   `[observability.logs]`/`[observability.traces]`; se a versão rejeitar
   ou ignorar o campo, não publicar.
3. **Licença.** `package.json` declara MIT sem arquivo `LICENSE` na raiz.
   Decisão do dono; nada criado ou alterado neste lote.
4. **Marca antiga residual** no repo/código (arquivos e ocorrências
   herdadas): limpeza/rebrand é lote separado, fora deste escopo.
5. Sem secret de elevação no vivo: chave falsa/prefixo não eleva cota
   (esperado). Secret nunca entra em commit.

## Ordem de merge e checklist pré-merge

1. Merge somente **após o PR #2** (sync do `worker.js` vivo v7); este lote
   parte da mesma `main` e toca arquivos disjuntos do PR #2 e do PR #1.
2. Confirmar Workers Builds/CI: o que dispara build/deploy, em qual
   branch e com qual comando/versão do wrangler.
3. Decisão de licença registrada (item 3 acima).
4. Reconferir o vivo (versão/deployment/bindings/redact) imediatamente
   antes do merge; se o vivo mudou, atualizar esta equivalência antes.
5. Só depois disso avaliar deploy a partir do repo, em lote separado,
   com rollback conhecido. Rollback v6
   `3b43337c-4a74-4769-97d8-02cb466ba58c` é só emergência: reexpõe falha
   já corrigida na v7.

## Rollback deste lote

Fechar o PR sem merge e apagar a branch `fix/wrangler-vivo-v7`.
Nenhum deploy foi feito; produção segue na v7.
