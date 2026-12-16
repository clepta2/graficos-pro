// Paridade SDK (graficos-pro.js) × Worker (worker.js): mesmo motor, sem divergência.
import assert from 'node:assert';
import sdk, * as sdkNs from './graficos-pro.js';
import worker, * as workerNs from './worker.js';

assert.deepEqual(Object.keys(sdkNs).sort(), Object.keys(workerNs).sort(), 'exports do SDK divergem do worker');
for (const nome of ['renderGraficoVazio', 'unidadeLabelDe', 'fmtValor', 'legendaSeriesSvg', 'notaNegativosSvg', 'truncar']) {
  assert.equal(typeof sdkNs[nome], 'function', `SDK sem ${nome}`);
}
assert.equal(sdkNs.CATALOGO_GRAFICOS.length, workerNs.CATALOGO_GRAFICOS.length, 'catálogo divergente');
assert.ok(sdkNs.CATALOGO_GRAFICOS.length >= 38, 'catálogo deveria ter ao menos 38 tipos');

const casos = [
  'tipo=bar&labels=Jan,Fev&valores=10,20&titulo=Teste',
  'tipo=bar&labels=&valores=&titulo=Vazio',
  'tipo=pareto&labels=&valores=',
  'tipo=funnel&labels=Visitas,Cadastro,Compra&valores=100,40,10',
  'tipo=heatmap&labels=Seg,Ter&valores=1,2',
  'tipo=donut&labels=A,B&valores=-5,15&moeda=BRL',
  'tipo=step_line&labels=A,B,C&valores=3,3,7&unidade=un',
];
for (const qs of casos) {
  const url = `https://graficos-pro-api.maputo2.workers.dev/api/grafico?${qs}`;
  const [a, b] = await Promise.all([sdk.fetch(new Request(url)), worker.fetch(new Request(url))]);
  assert.equal(a.status, b.status, `status divergente: ${qs}`);
  assert.equal(await a.text(), await b.text(), `SVG divergente: ${qs}`);
}

const del = await sdk.fetch(new Request('https://graficos-pro-api.maputo2.workers.dev/api/grafico?tipo=bar&valores=1', { method: 'DELETE' }));
assert.equal(del.status, 405, 'SDK deveria recusar escrita pública com 405');

console.log('test-sdk: paridade SDK × worker OK');
