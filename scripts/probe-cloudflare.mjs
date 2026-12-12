const url='https://agencyos-demo.pages.dev/cartera-c01.html';
try{
 const response=await fetch(url,{signal:AbortSignal.timeout(15000)});
 const body=await response.text();
 console.log(JSON.stringify({url,status:response.status,html:body.includes('Cartera de clientes'),revision:body.includes('data-revise'),length:body.length}));
 if(!response.ok||!body.includes('Cartera de clientes'))process.exitCode=1;
}catch(err){
 console.error('Cloudflare publication could not be verified:',err.message);
 process.exitCode=1;
}
