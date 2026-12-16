import worker from './worker.js';
const ctx = { waitUntil() {} };
async function svg(payload) {
  const req = new Request('https://graficos-pro-api.maputo2.workers.dev/api/grafico', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
  const r = await worker.fetch(req, {}, ctx);
  const s = await r.text();
  if (r.status !== 200) throw new Error(payload.tipo + ' status ' + r.status + ' ' + s.slice(0, 200));
  return s;
}
const texts = s => [...s.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1]);
function ok(cond, msg) { if (!cond) throw new Error('FALHOU: ' + msg); console.log('ok', msg); }
const base = { labels: ['Boleto', 'Pix', 'Dinheiro', 'Cartao'], valores: [300, 1500.5, 199.25, 900.25], moeda: 'BRL', titulo: 'T', largura: 640, altura: 360 };

// treemap: area proporcional (Pix 51,7% da area util) e todos os itens
let s = await svg({ ...base, tipo: 'treemap' });
let boxes = [...s.matchAll(/data-valor="([\d.]+)"/g)].map(m => +m[1]);
ok(boxes.length === 4 && boxes[0] === 1500.5, 'treemap ordena desc e mantem 4 itens ' + boxes);
let rects = [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
  .map(m => ({ w: +m[3], h: +m[4] })).filter(r => r.w > 20 && r.h > 20);
let areas = rects.map(r => (r.w + 4) * (r.h + 4));
let frac = areas[0] / areas.reduce((a, b) => a + b, 0);
ok(Math.abs(frac - 0.517) < 0.03, 'treemap area Pix ~51,7% (foi ' + (frac * 100).toFixed(1) + '%)');
ok(texts(s).some(t => t.includes('R$ 1,5 mil (51,7%)')), 'treemap texto compacto pt-BR ' + texts(s));

// funil preserva a ordem das etapas recebidas, % da 1a etapa
s = await svg({ ...base, tipo: 'funnel' });
let ft = texts(s);
ok(ft.indexOf('Boleto') < ft.indexOf('Pix') && ft.indexOf('Pix') < ft.indexOf('Dinheiro') && ft.indexOf('Dinheiro') < ft.indexOf('Cartao'), 'funil preserva ordem das etapas ' + ft);
ok(ft.some(t => t.includes('100,0% da 1ª')), 'funil % da 1a etapa ' + ft);

// cascata generica: ultima categoria nao vira total
s = await svg({ ...base, tipo: 'waterfall' });
ok(texts(s).some(t => t.startsWith('+R$ 900')), 'cascata ultima etapa eh delta ' + texts(s));
s = await svg({ tipo: 'waterfall', labels: ['Receita', 'Custos', 'Lucro Líquido'], valores: [1000, -400, 600], moeda: 'BRL', titulo: 'T', largura: 640, altura: 360 });
ok(texts(s).some(t => t === 'R$ 600'), 'cascata DRE total continua total ' + texts(s));

// pareto/pirulito com moeda pt-BR, sem decimal cru
for (const tipo of ['pareto', 'lollipop']) {
  s = await svg({ ...base, tipo });
  ok(!texts(s).includes('1500.5') && texts(s).some(t => t.includes('R$ 1,5 mil')), tipo + ' moeda pt-BR ' + texts(s));
}
// donut centro compacto pt-BR + negativo na legenda
s = await svg({ ...base, tipo: 'donut' });
ok(texts(s).includes('R$ 2,9 mil'), 'donut centro R$ 2,9 mil ' + texts(s));
s = await svg({ tipo: 'pie', labels: ['A', 'B'], valores: [100, -50], moeda: 'BRL', titulo: 'T', largura: 640, altura: 360 });
ok(texts(s).some(t => t.includes('-R$ 50,00')), 'pizza negativo real na legenda ' + texts(s));

// legenda multi: nenhuma serie some em largura pequena
s = await svg({ tipo: 'bar', labels: ['Jan', 'Fev'], titulo: 'T', largura: 320, altura: 300, moeda: 'BRL',
  series: [{ nome: 'Receita Bruta Loja Centro', valores: [10, 20] }, { nome: 'Despesas Operacionais', valores: [5, 7] },
           { nome: 'Lucro Liquido Final', valores: [5, 13] }] });
let lt = texts(s).join(' | ');
ok(/Receita/.test(lt) && /Despesas/.test(lt) && /Lucro/.test(lt), 'legenda multi nao descarta serie: ' + lt);

// antiabuso: escrita recusada
let r = await worker.fetch(new Request('https://graficos-pro-api.maputo2.workers.dev/api/grafico', { method: 'DELETE' }), {}, ctx);
ok(r.status === 405, 'DELETE 405');
console.log('ALL PASS');
