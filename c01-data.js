/* C01 unified demo domain; no real records or external requests. */
(function(){
'use strict';
const C=window.C01={selected:null,tab:'overview',period:new Date().toISOString().slice(0,7),filter:'all'};
C.id=()=>('c01'+Date.now().toString(36)+Math.random().toString(36).slice(2,7));
C.today=()=>new Date().toISOString().slice(0,10);
C.eur=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n/100);
C.parse=s=>{const x=String(s).trim();if(!/^\d{1,8}(\.\d{1,2})?$/.test(x))throw Error('Importe inválido (máximo dos decimales)');const [a,b='']=x.split('.');const n=Number(a)*100+Number(b.padEnd(2,'0'));if(n>1000000000)throw Error('Importe excesivo');return n};
C.esc=s=>escapeHTML(String(s??''));
C.ensure=c=>{
 if(c.c01&&Array.isArray(c.c01.services)){
  c.c01.joined??=c.crm?.joined||'';c.c01.paymentMethod??=c.crm?.paymentMethod||'';c.c01.notes??=c.crm?.notes||'';
  return c.c01;
 }
 const old=c.crm||{};
 const x={owner:old.owner||'',review:old.nextReview||'',joined:old.joined||'',paymentMethod:old.paymentMethod||'',notes:old.notes||c.notes||'',contacts:[],services:[],obligations:[],receipts:[],adjustments:[],costs:{},evidence:[],events:[]};
 if(c.relationshipType==='pro_bono'){
  x.services.push({id:'janda-website',name:'Diseño y desarrollo de web corporativa',modality:'project',billing:'none',status:'ended',amount:null,agreement:null,start:null,end:null,deliveryStatus:'delivered',website:c.website||'https://www.cerramientoslajanda.com/',economicType:'no_charge'});
  x.events.push({id:C.id(),date:'',label:'Página web terminada y validada con el cliente; sin contraprestación económica.'});
 }else if(c.relationshipType==='internal'){
  x.services.push({id:'padeldna-platform',name:'Desarrollo y validación de PadelDNA',modality:'internal',billing:'none',status:'active',amount:null,agreement:null,start:null,end:null,economicType:'internal'});
  x.events.push({id:C.id(),date:'',label:'Proyecto interno de producto; sin ingresos comerciales.'});
 }else if(c.relationshipType==='lead'){
  x.services.push({id:'daniuska-social',name:'Gestión de contenido para redes sociales (prevista)',modality:'managed',billing:'monthly',status:'proposed',amount:null,agreement:null,start:null,end:null});
  x.events.push({id:C.id(),date:'',label:'Oportunidad comercial futura; sin inicio, contrato o cobro registrados.'});
 }
 c.c01=x;return x;
};
C.client=()=>data.clients.find(c=>String(c.id)===String(C.selected))||data.clients[0];
C.active=c=>C.ensure(c).services.filter(s=>s.status==='active'&&s.agreement&&s.start&&s.modality!=='internal'&&s.billing!=='none');
C.netReceipt=(c,r)=>r.amount-C.ensure(c).adjustments.filter(a=>a.receipt===r.id).reduce((n,a)=>n+a.amount,0);
C.received=(c,o)=>C.ensure(c).receipts.filter(r=>r.obligation===o.id).reduce((n,r)=>n+C.netReceipt(c,r),0);
C.pending=(c,o)=>Math.max(0,o.amount-C.received(c,o));
C.monthlyNet=(c,p)=>C.ensure(c).receipts.filter(r=>r.date.slice(0,7)===p).reduce((n,r)=>n+r.amount,0)-C.ensure(c).adjustments.filter(a=>a.date.slice(0,7)===p).reduce((n,a)=>n+a.amount,0);
C.profit=(c,p)=>{const x=C.ensure(c).costs[p],net=C.monthlyNet(c,p);if(!x)return null;const labor=Math.round(x.minutes*x.hourly/60);return {received:net,labour:labor,direct:x.direct,contribution:net-x.direct-labor,ratio:net>0?(net-x.direct-labor)/net:null}};
C.metrics=()=>{let monthly=0,net=0,pending=0,overdue=0,active=0;data.clients.forEach(c=>{const x=C.ensure(c),services=C.active(c);if(services.length)active++;monthly+=services.filter(s=>s.billing==='monthly').reduce((n,s)=>n+s.amount,0);net+=x.receipts.reduce((n,r)=>n+C.netReceipt(c,r),0);x.obligations.forEach(o=>{pending+=C.pending(c,o);if(o.due<C.today())overdue+=C.pending(c,o)})});return {active,monthly,net,pending,overdue}};
C.issues=()=>{
 const items=[],today=C.today(),plus30=new Date(today+'T12:00:00');plus30.setDate(plus30.getDate()+30);const horizon=plus30.toISOString().slice(0,10);
 data.clients.forEach(c=>{
  const x=C.ensure(c);if(c.relationshipType==='internal'||c.relationshipType==='pro_bono')return;
  x.obligations.forEach(o=>{const balance=C.pending(c,o);if(balance>0)items.push({id:'due-'+o.id,client:c,priority:o.due<today?1:4,title:o.due<today?'Cobro vencido':'Cobro pendiente',detail:C.eur(balance)+' pendientes · '+o.reference+' · Vence '+o.due,evidence:o.reference,action:'Preparar seguimiento del cobro'})});
  x.services.forEach(s=>{if(s.status==='active'&&s.end&&s.end<=horizon)items.push({id:'end-'+s.id,client:c,priority:2,title:'Revisar renovación',detail:s.name+' finaliza '+s.end,evidence:s.agreement,action:'Preparar renovación'});if(s.status==='proposed')items.push({id:'proposal-'+s.id,client:c,priority:3,title:'Propuesta sin confirmar',detail:s.name+' · No contabilizar como contrato',evidence:'Propuesta',action:'Revisar propuesta'})});
  if(!x.owner)items.push({id:'owner-'+c.id,client:c,priority:2,title:'Falta responsable',detail:'Asignar interlocutor interno para el seguimiento',evidence:'Ficha comercial',action:'Asignar responsable'});
  if(x.review&&x.review<=today)items.push({id:'review-'+c.id,client:c,priority:2,title:'Revisión comercial pendiente',detail:'Fecha prevista: '+x.review,evidence:'Calendario comercial',action:'Preparar revisión'});
  const p=C.profit(c,C.period);if(p&&p.received>0&&p.ratio<.25)items.push({id:'margin-'+c.id+'-'+C.period,client:c,priority:2,title:'Rentabilidad bajo objetivo',detail:C.eur(p.contribution)+' de contribución en '+C.period,evidence:'Costes, horas y cobros',action:'Revisar precios y dedicación'});
  const covered=new Set(x.services.filter(s=>['proposed','active'].includes(s.status)).map(s=>s.modality));
  x.evidence.filter(e=>e.approved&&e.need&&e.source&&!covered.has(e.kind)).forEach(e=>items.push({id:'opportunity-'+e.id,client:c,priority:3,title:'Oportunidad documentada',detail:e.need,evidence:e.source,action:'Preparar propuesta para revisión'}));
 });
 return items.sort((a,b)=>a.priority-b.priority||a.client.name.localeCompare(b.client.name));
};
C.record=(c,label)=>{C.ensure(c).events.unshift({id:C.id(),date:C.today(),label});save();render()};
C.makeTask=id=>{const a=C.issues().find(v=>v.id===id);if(!a)return;const existing=data.tasks.find(t=>t.c01Action===id&&!t.done);if(existing){toast('Ya existe una tarea abierta');return}const next=Math.max(0,...data.tasks.map(t=>Number(t.id)||0))+1;data.tasks.push({id:next,clientId:a.client.id,title:a.action+': '+a.client.name,priority:a.priority===1?'Alta':'Media',done:false,hours:0,c01Action:id,reason:a.detail});C.record(a.client,'Tarea preparada: '+a.title);toast('Acción preparada en Tareas y seguimiento')};
C.seed=()=>{data.clients.forEach(C.ensure);if(!C.selected||!data.clients.some(c=>String(c.id)===String(C.selected)))C.selected=String(data.clients[0]?.id||'');save()};
})();
