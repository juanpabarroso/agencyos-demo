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
 if(c.c01&&Array.isArray(c.c01.services)){c.c01.joined??=c.crm?.joined||'';c.c01.paymentMethod??=c.crm?.paymentMethod||'';c.c01.notes??=c.crm?.notes||'';return c.c01;}
 const old=c.crm||{},real=false,aurora=c.name==='Aurora Studio Demo',internal=old.kind==='internal';
 c.c01={owner:old.owner||'',review:old.nextReview||'',joined:old.joined||'',paymentMethod:old.paymentMethod||'',notes:old.notes||'',contacts:[],services:[],obligations:[],receipts:[],adjustments:[],costs:{},evidence:[],events:[]};
 if(aurora){
  c.c01.owner='Responsable ficticio';c.c01.review='2026-12-20';
  c.c01.contacts.push({id:C.id(),name:'Contacto de ejemplo',role:'Coordinación',email:'',phone:''});
  c.c01.services.push({id:'c01-seed-social',name:'Gestión de redes',modality:'managed',billing:'monthly',status:'active',amount:17500,agreement:'ACUERDO-DEMO-175',start:'2026-12-01',end:'2027-01-31'});
  c.c01.obligations.push({id:'c01-seed-invoice',service:'c01-seed-social',amount:17500,due:'2026-12-08',reference:'OBL-DEMO-001'});
  c.c01.receipts.push({id:'c01-seed-receipt',obligation:'c01-seed-invoice',amount:5000,date:'2026-12-05',reference:'COBRO-DEMO-001'});
  c.c01.costs['2026-12']={direct:1500,minutes:180,hourly:2000};
  c.c01.evidence.push({id:C.id(),need:'Disponer de vídeos propios para campañas futuras',source:'Brief ficticio aprobado',kind:'video',approved:true});
  c.c01.events.push({id:C.id(),date:'2026-12-05',label:'Cobro de prueba de 50 €'},{id:C.id(),date:'2026-12-01',label:'Acuerdo ficticio confirmado'});
 }else if(!internal){
  c.c01.services.push({id:C.id(),name:'Web comercial',modality:'project',billing:'once',status:'proposed',amount:null,agreement:null,start:null,end:null});
 }
 return c.c01;
};
C.client=()=>data.clients.find(c=>String(c.id)===String(C.selected))||data.clients[0];
C.active=c=>C.ensure(c).services.filter(s=>s.status==='active'&&s.agreement&&s.start);
C.netReceipt=(c,r)=>r.amount-C.ensure(c).adjustments.filter(a=>a.receipt===r.id).reduce((n,a)=>n+a.amount,0);
C.received=(c,o)=>C.ensure(c).receipts.filter(r=>r.obligation===o.id).reduce((n,r)=>n+C.netReceipt(c,r),0);
C.pending=(c,o)=>Math.max(0,o.amount-C.received(c,o));
C.monthlyNet=(c,p)=>C.ensure(c).receipts.filter(r=>r.date.slice(0,7)===p).reduce((n,r)=>n+r.amount,0)-C.ensure(c).adjustments.filter(a=>a.date.slice(0,7)===p).reduce((n,a)=>n+a.amount,0);
C.profit=(c,p)=>{const x=C.ensure(c).costs[p],net=C.monthlyNet(c,p);if(!x)return null;const labor=Math.round(x.minutes*x.hourly/60);return {received:net,labour:labor,direct:x.direct,contribution:net-x.direct-labor,ratio:net>0?(net-x.direct-labor)/net:null}};
C.metrics=()=>{let monthly=0,net=0,pending=0,overdue=0,active=0;data.clients.forEach(c=>{const x=C.ensure(c),services=C.active(c);if(services.length)active++;monthly+=services.filter(s=>s.billing==='monthly').reduce((n,s)=>n+s.amount,0);net+=x.receipts.reduce((n,r)=>n+C.netReceipt(c,r),0);x.obligations.forEach(o=>{pending+=C.pending(c,o);if(o.due<C.today())overdue+=C.pending(c,o)})});return {active,monthly,net,pending,overdue}};
C.issues=()=>{
 const items=[],today=C.today(),plus30=new Date(today+'T12:00:00');plus30.setDate(plus30.getDate()+30);const horizon=plus30.toISOString().slice(0,10);
 data.clients.forEach(c=>{
  const x=C.ensure(c);if(c.crm?.kind==='internal')return;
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
C.seed=()=>{if(!data.clients.some(c=>c.name==='Taller Horizonte Demo')){const id=Math.max(0,...data.clients.map(c=>Number(c.id)||0))+1;data.clients.push({id,name:'Taller Horizonte Demo',sector:'Servicios industriales',fee:0,goal:'Validar una propuesta de captación B2B.',notes:'Prospecto totalmente ficticio.',answers:{},submitted:null,crm:{kind:'other',joined:'',services:['Web comercial'],billing:'none',amount:0,contractStatus:'Propuesta',payments:[],history:[],owner:'',contact:'',nextReview:'',notes:''}})}data.clients.forEach(C.ensure);if(!C.selected)C.selected=String(data.clients[0]?.id||'');save()};
})();
