import worker from './worker.js';
const tipos=['bar','bar_horizontal','line','step_line','area','donut','pie','radar','stacked_bar','pareto','funnel','treemap','lollipop','waterfall','gauge','kpi','progress','bullet','rings','heatmap','scatter','pyramid','dumbbell','waffle','ticker','badge','mapa_brasil','combo','candlestick','sparkline','gantt','boxplot','sankey','calendar','tornado','venn','risk_matrix','sunburst','dashboard'];
const cenarios={
 normal:{labels:['Dinheiro','PIX','Cartão','Fiado'],valores:[120,80,45,10],cores:['#10b981','#6366f1','#f59e0b','#ef4444']},
 unico:{labels:['Dinheiro'],valores:[28.25],cores:['#10b981']},
 zeros:{labels:['seg','ter','qua','qui'],valores:[0,0,0,0]},
 vazio:{labels:[],valores:[]},
 semdados100:{labels:['Sem dados'],valores:[100],cores:['#334155']},
 semvendas1:{labels:['Sem vendas'],valores:[1]},
 negativo:{labels:['Entradas','Saídas','Saldo'],valores:[100,-40,60]},
 muitos:{labels:Array.from({length:30},(_,i)=>'Item '+i),valores:Array.from({length:30},(_,i)=>i*3)},
 series:{labels:['00h','01h','02h','03h'],valores:[0,0,0,0],series:[{nome:'Hoje',valores:[0,0,0,0],cor:'#10b981'},{nome:'Ontem',valores:[0,28.25,0,0],cor:'#94a3b8'}]},
 semparams:{},
};
let ip=0, falhas=[];
async function post(body){const r=await worker.fetch(new Request('https://x/api/grafico',{method:'POST',headers:{'Content-Type':'application/json','CF-Connecting-IP':'198.51.100.'+(++ip%250)},body:JSON.stringify(body)}),{},{});return {status:r.status,text:await r.text()};}
for(const tipo of tipos){for(const [nome,c] of Object.entries(cenarios)){
 const {status,text}=await post({tipo,titulo:' ',bg:'transparent',borda:'none',moeda:'BRL',tema:'dark',largura:720,altura:360,...c});
 const texts=[...text.matchAll(/<text[^>]*>(.*?)<\/text>/gs)].map(m=>m[1].replace(/<[^>]+>/g,'').trim()).filter(Boolean);
 const bad=/NaN|Infinity|undefined/.test(text);
 const vazioEsperado=['zeros','vazio','semdados100','semvendas1','semparams'].includes(nome);
 const temVazio=text.includes('Sem dados neste período');
 let problema=null;
 if(status!==200) problema='status '+status;
 else if(bad) problema='NaN/Infinity/undefined';
 else if(vazioEsperado && !temVazio) problema='deveria ser estado vazio';
 else if(!vazioEsperado && temVazio && !(tipo==='radar'&&nome==='unico')) problema='vazio indevido';
 else if(nome==='semdados100' && /R\$ 100/.test(text)) problema='dado falso 100';
 else if(nome==='zeros' && /R\$ 10,00|TOTAL/.test(text) && temVazio===false) problema='eixo/total falso';
 if(problema) falhas.push(`${tipo}/${nome}: ${problema} txt=${texts.slice(0,6).join('|')}`);
 console.log([tipo,nome,status,'texts='+texts.length,'vazio='+temVazio,problema?'FALHA '+problema:'ok'].join('\t'));
}}
// checagens pontuais
async function check(nome, body, deve, naoDeve){
 const {status,text}=await post(body);
 const ok=status===200 && deve.every(d=>text.includes(d)) && naoDeve.every(d=>!text.includes(d));
 console.log('CHECK',nome,ok?'ok':'FALHA status='+status);
 if(!ok) falhas.push('check '+nome+' :: '+text.slice(0,300));
}
await check('step series legenda+eixo',{tipo:'step_line',titulo:' ',moeda:'BRL',largura:720,altura:360,...cenarios.series},['Hoje','Ontem','R$ 28,25','Valores em R$'],['Sem dados neste']);
await check('bar_h series',{tipo:'bar_horizontal',titulo:' ',moeda:'BRL',largura:720,altura:360,...cenarios.series},['Hoje','Ontem','R$ 28,25'],['Sem dados neste']);
await check('radar escala+valor',{tipo:'radar',titulo:' ',labels:['A','B','C','D'],valores:[10,20,30,40],largura:600,altura:400},['40','10'],['Eixo 5']);
await check('funil ordem',{tipo:'funnel',titulo:' ',labels:['Visitas','Leads','Vendas'],valores:[100,300,50],largura:640,altura:360},['da 1ª','+200% vs anterior'],[]);
await check('donut negativo nota',{tipo:'donut',titulo:' ',moeda:'BRL',largura:720,altura:360,...cenarios.negativo},['Não vira fatia','TOTAL'],[]);
await check('pareto vazio 200',{tipo:'pareto',titulo:' ',labels:[],valores:[],largura:720,altura:360},['Sem dados neste período'],[]);
await check('demo mantem exemplo',{tipo:'bar',demo:true,largura:600,altura:320},['Jan'],['Sem dados neste']);
await check('gauge zero explicito',{tipo:'gauge',valor:0,largura:500,altura:300},['0'],['Sem dados neste']);
await check('badge explicito',{tipo:'badge',label:'API',status:'ok',largura:300,altura:60},['API','ok'],['Sem dados neste']);
await check('unidade quantidade',{tipo:'bar',titulo:' ',unidade:'quantidade',labels:['A','B'],valores:[3,5],largura:600,altura:320},['Quantidade'],['R$']);
await check('waterfall legenda',{tipo:'waterfall',titulo:' ',moeda:'BRL',largura:720,altura:360,...cenarios.negativo},['Soma (verde)','Tira (vermelho)','Total (azul)'],[]);
console.log(falhas.length?'\nFALHAS '+falhas.length+'\n'+falhas.join('\n'):'\nTODOS OK');
process.exit(falhas.length?1:0);
