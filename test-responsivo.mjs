// SVG contido no container + legenda pizza/rosca nome + valor moeda + percentual
import worker from './worker.js';
const labels=["Vencido","Hoje","1-7 dias","8-30 dias","31-90 dias","+90 dias"];
let fail=0;
for(const tipo of ["bar","line","area","donut","pie","radar","stacked_bar","pareto"]){
  const body={tipo,labels,valores:[0,0,4.56,0,0,0],titulo:" ",bg:"transparent",borda:"none",tema:"dark",largura:1200,altura:230,moeda:"BRL"};
  if(tipo==="stacked_bar")body.series=[{nome:"A pagar",valores:[0,0,4.56,0,0,0]}];
  const r=await worker.fetch(new Request("https://x/api/grafico",{method:"POST",headers:{"Content-Type":"application/json","User-Agent":"Mozilla/5.0"},body:JSON.stringify(body)}),{},{});
  const svg=await r.text();const root=(svg.match(/<svg[^>]*>/)||[""])[0];
  const ok=r.status===200&&root.includes("height:100%")&&root.includes("max-height:100%")&&!root.includes("height:auto");
  console.log(tipo,ok?"OK":"FALHA");if(!ok)fail++;
  if(tipo==="pie")for(const t of ["1-7 dias","R$ 4,56","100,0%"])if(!svg.includes(t)){console.log("falta",t);fail++;}
}
console.log(fail?"FAIL":"ALL PASS");process.exit(fail?1:0);
