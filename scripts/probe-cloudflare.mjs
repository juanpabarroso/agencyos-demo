const checks=[
 {url:'https://agencyos-demo.pages.dev/',required:['Aurora Studio Demo','NexoSport Demo','cartera-c01.html'],forbidden:['DANIUSKA_BRIEF','agencyos-studio-v4','Daniuska Santos Nails','PadelDNA']},
 {url:'https://agencyos-demo.pages.dev/cartera-c01.html',required:['Cartera de clientes','data-revise','restartDemo'],forbidden:['DANIUSKA_BRIEF','agencyos-studio-v4']}
];
let failed=false;
for(const c of checks){
 try{
  const response=await fetch(c.url,{signal:AbortSignal.timeout(15000)});
  const html=await response.text();
  const missing=c.required.filter(x=>!html.includes(x));
  const leaked=c.forbidden.filter(x=>html.includes(x));
  const result={url:c.url,status:response.status,bytes:html.length,missing,leaked};
  console.log(JSON.stringify(result));
  if(!response.ok||missing.length||leaked.length)failed=true;
 }catch(error){console.error(c.url+': '+error.message);failed=true}
}
if(failed)process.exitCode=1;
