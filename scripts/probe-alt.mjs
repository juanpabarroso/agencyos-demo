const root='https://agencyos-demo-fallback.vercel.app';
const checks=[
 {path:'/',expected:['id="c01Workspace"','c01-view.js','Cartera de clientes','Cerramientos La Janda','PadelDNA','Daniuska Santos Nails'],forbidden:['>Vista previa C01','Aurora Studio Demo','NexoSport Demo','Cuota mensual (€)']},
 {path:'/c01-data.js',expected:['window.C01','C.metrics','C.issues']},
 {path:'/c01-view.js',expected:['Expediente comercial unificado','Centro de decisiones']},
 {path:'/c01-events.js',expected:['kind===\'obligation\'','C.makeTask']},
 {path:'/c01-integrado.css',expected:['.c01-operational','.c01-summary']},
 {path:'/cartera-c01.html',expected:['vista previa anterior se ha retirado']}
];
let failed=false;
for(const item of checks){
 const url=root+item.path;
 try{
  const res=await fetch(url,{signal:AbortSignal.timeout(12000)}),body=await res.text();
  const missing=item.expected.filter(x=>!body.includes(x)),forbidden=(item.forbidden||[]).filter(x=>body.includes(x));
  console.log(JSON.stringify({url,status:res.status,bytes:body.length,missing,forbidden}));
  if(res.status!==200||missing.length||forbidden.length)failed=true;
 }catch(error){failed=true;console.error(url+' '+error.message)}
}
if(failed)process.exitCode=1;
