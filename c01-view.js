/* Visual C01 workspace inside the existing Clients navigation. */
(function(){
'use strict';
const C=window.C01,esc=C.esc,euro=C.eur,el=id=>document.getElementById(id);
const badge=(name,tone='')=>'<span class="c01-tag '+tone+'">'+esc(name)+'</span>';
const btn=(label,action,id,primary=false)=>'<button type="button" class="c01-btn '+(primary?'primary':'')+'" data-c01-action="'+esc(action)+'" data-c01-id="'+esc(id)+'">'+esc(label)+'</button>';
const input=(label,name,value='',type='text',extra='')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
const box=(title,body)=>'<div class="c01-box"><h4>'+title+'</h4>'+body+'</div>';
const detail=(title,body)=>'<details><summary class="c01-link">'+title+'</summary>'+body+'</details>';
const form=(kind,body,label)=>'<form class="c01-form" data-c01-form="'+kind+'">'+body+'<button type="submit" class="c01-btn primary">'+label+'</button></form>';
const svcName=(s)=>({managed:'Gestión de la agencia',hybrid:'Servicio híbrido',self_service:'Autoservicio IA',project:'Proyecto puntual',maintenance:'Mantenimiento'})[s.modality]||'Servicio';
const periodic=s=>({monthly:'mensual',once:'pago único',annual:'anual'})[s.billing]||'sin facturación';
const relationLabel=c=>({lead:'Futuro cliente',client:'Cliente comercial',pro_bono:'Proyecto entregado · sin cobro',internal:'Proyecto interno'})[c.relationshipType]||(C.active(c).length?'Cliente contratado':'En seguimiento');
const safeWeb=value=>{try{const u=new URL(String(value));return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}};
function summary(){const m=C.metrics();const metrics=[['Clientes con acuerdo vigente',m.active,'No se cuentan propuestas'],['Cuota mensual contratada',euro(m.monthly),'Diferente del cobro'],['Cobros netos',euro(m.net),'Ajustados por devoluciones'],['Pendiente',euro(m.pending),'Solo obligaciones registradas'],['Vencido',euro(m.overdue),'Requiere seguimiento']];el('c01Summary').innerHTML=metrics.map(([a,b,c])=>'<div class="c01-metric"><small>'+a+'</small><strong>'+b+'</strong><em>'+c+'</em></div>').join('')}
function clientList(){
 const q=(el('c01Filter')?.value||'').trim().toLowerCase();
 el('c01Clients').innerHTML=data.clients.filter(c=>[c.name,c.sector,...C.ensure(c).services.map(s=>s.name)].join(' ').toLowerCase().includes(q)).map(c=>'<button class="c01-client '+(String(c.id)===String(C.selected)?'active':'')+'" data-c01-client="'+c.id+'"><span class="c01-avatar">'+esc(c.name[0]||'?')+'</span><span class="c01-client-content"><strong>'+esc(c.name)+'</strong><small>'+esc(c.sector)+' · '+relationLabel(c)+'</small></span><span>›</span></button>').join('')||'<div class="c01-empty">Sin resultados</div>';
}
function issueCard(a){const linked=data.tasks.find(t=>t.c01Action===a.id&&!t.done);return '<div class="c01-rec"><div class="c01-tags">'+badge(a.priority===1?'Urgente':a.priority===2?'Revisar':'Oportunidad',a.priority===1?'red':a.priority===2?'amber':'')+badge(a.client.name)+'</div><h4 style="margin:9px 0">'+esc(a.title)+'</h4><p class="c01-muted">'+esc(a.detail)+'</p><p class="c01-overline">Evidencia: '+esc(a.evidence)+'</p><div class="c01-buttons">'+(linked?badge('Tarea abierta','green'):btn('Crear tarea','task',a.id,true))+btn('Abrir ficha','client',a.client.id)+'</div></div>'}
function alerts(){const items=C.issues();el('c01Alerts').innerHTML='<div class="c01-sectionheading"><h2 style="margin:0">Centro de decisiones</h2>'+badge(items.length+' acciones',items.length?'amber':'green')+'</div><p class="c01-muted">Prioridades comerciales justificadas. Cada recomendación puede generar una tarea real en el módulo de seguimiento de la demo, sin enviar nada al cliente.</p><div class="c01-buttons">'+btn('Todas','filter','all')+btn('Prioritarias','filter','priority')+'</div>'+((C.filter==='priority'?items.filter(a=>a.priority<=2):items).slice(0,7).map(issueCard).join('')||'<div class="c01-empty">Sin incidencias registradas</div>')}
function overview(c){
 const x=C.ensure(c),act=C.active(c),due=x.obligations.reduce((n,o)=>n+C.pending(c,o),0),net=x.receipts.reduce((n,r)=>n+C.netReceipt(c,r),0),margin=C.profit(c,C.period);
 return '<div class="c01-grid">'+box('Relación y conocimiento',badge(relationLabel(c),act.length?'green':c.relationshipType==='pro_bono'?'':'amber')+'<p class="c01-muted">'+esc(c.goal||'Objetivo del cliente no documentado')+'</p><p class="c01-muted">Responsable: <b>'+esc(x.owner||'Sin asignar')+'</b><br>Revisión: '+esc(x.review||'Sin fecha')+'<br>Contactos: '+x.contacts.length+'</p>'+btn('Gestionar relación','tab','relacion'))+
 box('Servicios y acuerdos','<div class="c01-value">'+act.length+' activos</div><p class="c01-muted">'+x.services.length+' servicios independientes · '+x.obligations.length+' obligaciones</p>'+btn('Gestionar contratos','tab','servicios'))+
 box('Situación económica','<div class="c01-value">'+euro(net)+'</div><p class="c01-muted">Neto cobrado · '+euro(due)+' pendiente de cobro</p>'+btn('Ver cobros','tab','cobros'))+
 box('Contribución mensual','<div class="c01-value">'+(margin?euro(margin.contribution):'Pendiente')+'</div><p class="c01-muted">'+(margin?(margin.ratio===null?'Ratio no aplicable':(margin.ratio*100).toFixed(1)+' % sobre cobros'):'Faltan costes y dedicación')+'</p>'+btn('Ver rentabilidad','tab','rentabilidad'))+'</div>'+
 (safeWeb(c.website)?'<div class="c01-box" style="margin-top:13px"><h4>Proyecto digital</h4><p class="c01-muted">Sitio web del cliente, indicado en el expediente.</p><a class="c01-btn" href="'+esc(safeWeb(c.website))+'" target="_blank" rel="noopener noreferrer">Abrir sitio web</a></div>':'')+ '<div class="c01-box" style="margin-top:13px"><h4>Seguimiento personalizado</h4>'+ (C.issues().filter(a=>a.client.id===c.id).slice(0,3).map(issueCard).join('')||'<div class="c01-empty">Sin actuaciones pendientes</div>')+'</div>';
}
function relationship(c){
 const x=C.ensure(c);
 const contacts=x.contacts.map(z=>{
  const fields='<input type="hidden" name="contactId" value="'+esc(z.id)+'">'+
   input('Nombre','name',z.name,'text','required maxlength="120"')+
   input('Cargo','role',z.role,'text','maxlength="100"')+
   input('Correo','email',z.email,'email','maxlength="254"')+
   input('Teléfono','phone',z.phone,'tel','maxlength="40"');
  return '<div class="c01-line"><div><strong>'+esc(z.name)+'</strong><small>'+esc(z.role||'Sin cargo')+' · '+esc(z.email||'Correo pendiente')+' · '+esc(z.phone||'Teléfono pendiente')+'</small>'+
   detail('Editar contacto',form('contactEdit',fields,'Guardar contacto'))+'</div></div>';
 }).join('');
 const relationFields='<label>Tipo de relación<select name="relationshipType">'+[['lead','Futuro cliente'],['client','Cliente comercial'],['pro_bono','Colaboración / sin contraprestación'],['internal','Proyecto interno']].map(([key,title])=>'<option value="'+key+'" '+(c.relationshipType===key?'selected':'')+'>'+title+'</option>').join('')+'</select></label>'+
  input('Web del proyecto','website',c.website||'','url','maxlength="255" placeholder="https://..."')+
  input('Responsable interno','owner',x.owner,'text','maxlength="120"')+
  input('Fecha de incorporación','joined',x.joined,'date')+
  input('Próxima revisión','review',x.review,'date')+
  input('Forma de pago acordada','paymentMethod',x.paymentMethod,'text','maxlength="120"')+
  '<label class="wide">Objetivo resumido<textarea name="goal" maxlength="700">'+esc(c.goal||'')+'</textarea></label>'+
  '<label class="wide">Notas comerciales<textarea name="notes" maxlength="1500">'+esc(x.notes||'')+'</textarea></label>';
 const contactFields=input('Nombre','name','','text','required maxlength="120"')+
  input('Cargo','role','','text','maxlength="100"')+
  input('Correo','email','','email','maxlength="254"')+
  input('Teléfono','phone','','tel','maxlength="40"');
 return '<div class="c01-grid">'+box('Gestión comercial y documentación',form('relation',relationFields,'Guardar seguimiento'))+
  box('Contactos del cliente',contacts+'<h4>Añadir contacto</h4>'+form('contact',contactFields,'Añadir contacto'))+'</div>';
}
function serviceForm(){return '<div class="c01-box" style="margin-top:15px"><h4>Registrar propuesta de nuevo servicio</h4>'+form('service',input('Nombre del servicio','name','','text','required maxlength="120"')+'<label>Modalidad<select name="modality"><option value="managed">Gestión de la agencia</option><option value="hybrid">Híbrido</option><option value="self_service">Autoservicio IA</option><option value="project">Proyecto web</option><option value="maintenance">Mantenimiento</option></select></label><label>Periodicidad<select name="billing"><option value="monthly">Mensual</option><option value="annual">Anual</option><option value="once">Pago único</option></select></label>','Crear propuesta')+'</div>'}
function serviceRow(s){
 let extra='';
 if(s.status==='proposed'){extra=detail('Confirmar acuerdo',form('activate','<input type="hidden" name="service" value="'+esc(s.id)+'">'+input('Precio acordado (€)','amount','','number','required min="0" step=".01"')+input('Referencia documental','reference','','text','required maxlength="180"')+input('Inicio','start',C.today(),'date','required')+input('Revisión','review','','date')+input('Fin del servicio','end','','date'),'Confirmar contrato'))+btn('Rechazar','reject',s.id)}
 if(s.status==='active'||s.status==='paused'){extra='<div class="c01-buttons">'+btn(s.status==='active'?'Pausar':'Reanudar',s.status==='active'?'pause':'resume',s.id)+btn('Finalizar','end',s.id)+'</div>'+detail('Crear nueva versión del acuerdo',form('revise','<input type="hidden" name="service" value="'+esc(s.id)+'">'+input('Nuevo precio (€)','amount',s.amount/100,'number','required min="0" step=".01"')+input('Nueva referencia contractual','reference','','text','required maxlength="180"')+input('Inicio','start',C.today(),'date','required min="'+esc(s.start||'')+'"'),'Versionar acuerdo'))}
 return '<div class="c01-line"><div><strong>'+esc(s.name)+'</strong><small>'+svcName(s)+' · '+periodic(s)+'</small><small>'+esc(s.agreement||'Sin acuerdo firmado')+(s.start?' · Inicio '+s.start:'')+(s.end?' · Fin '+s.end:'')+'</small><div class="c01-buttons">'+extra+'</div></div><div style="text-align:right">'+badge(s.deliveryStatus==='delivered'?'Entregado':s.modality==='internal'?'Interno':s.status==='active'?'Activo':s.status==='proposed'?'Propuesta':s.status==='paused'?'Pausado':s.status==='ended'?'Finalizado':'Rechazado',s.status==='active'?'green':s.status==='proposed'?'amber':'')+'<strong style="display:block;margin-top:8px">'+(s.economicType==='no_charge'?'Sin contraprestación':s.modality==='internal'?'Sin ingresos comerciales':s.amount===null?'No acordado':euro(s.amount))+'</strong></div></div>';
}
function services(c){const x=C.ensure(c);return '<div class="c01-sectionheading"><h3>Servicios contratados y propuestos</h3>'+badge(x.services.length+' servicios')+'</div><p class="c01-muted">Cada servicio tiene su ciclo de vida, precio, acuerdo y pagos propios. Las propuestas no se contabilizan como ingresos.</p>'+(x.services.map(serviceRow).join('')||'<div class="c01-empty">No hay servicios registrados</div>')+serviceForm()}
function receipts(c){
 const x=C.ensure(c);
 let rows='';
 for(const o of x.obligations){
  let paymentHistory='';
  for(const receipt of x.receipts.filter(r=>r.obligation===o.id)){
   const remaining=C.netReceipt(c,receipt);
   const audit=x.adjustments.filter(a=>a.receipt===receipt.id).map(a=>'<p class="c01-muted">'+esc(a.kind)+' · '+euro(a.amount)+' · '+esc(a.reference)+'</p>').join('');
   let adjustmentForm='';
   if(remaining>0){
    const fields='<input type="hidden" name="receipt" value="'+esc(receipt.id)+'"><label>Tipo<select name="kind"><option value="correction">Corrección</option><option value="refund">Devolución</option></select></label>'+
      input('Importe (€)','amount','','number','required min=".01" step=".01" max="'+(remaining/100).toFixed(2)+'"')+
      input('Fecha','date',C.today(),'date','required')+input('Referencia','reference','','text','required maxlength="180"');
    adjustmentForm=form('adjust',fields,'Registrar ajuste');
   }
   paymentHistory+=detail('Cobro '+euro(receipt.amount)+' · '+esc(receipt.reference)+' · neto '+euro(remaining),audit+adjustmentForm);
  }
  let payForm='';
  const pending=C.pending(c,o);
  if(pending>0){
   const fields='<input type="hidden" name="obligation" value="'+esc(o.id)+'">'+
    input('Importe cobrado (€)','amount','','number','required min=".01" step=".01" max="'+(pending/100).toFixed(2)+'"')+
    input('Fecha','date',C.today(),'date','required')+
    input('Referencia de cobro','reference','','text','required maxlength="180"');
   payForm=form('payment',fields,'Registrar cobro');
  }
  const lines='<div class="c01-line"><span>Obligación</span><strong>'+euro(o.amount)+'</strong></div>'+
    '<div class="c01-line"><span>Neto recibido</span><strong>'+euro(C.received(c,o))+'</strong></div>'+
    '<div class="c01-line"><span>Saldo pendiente</span><strong>'+euro(pending)+'</strong></div>';
  rows+='<div class="c01-box" style="margin:10px 0"><div class="c01-sectionheading"><h4>'+esc(o.reference)+'</h4>'+badge(pending?'Pendiente':'Cobrado',pending?'amber':'green')+'</div>'+
    '<p class="c01-muted">'+esc(x.services.find(s=>s.id===o.service)?.name||'Versión previa')+' · Vence '+esc(o.due)+'</p>'+lines+paymentHistory+payForm+'</div>';
 }
 const active=C.active(c);
 let add='';
 if(active.length){
  const options=active.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>').join('');
  const fields='<label>Contrato asociado<select name="service">'+options+'</select></label>'+
   input('Importe (€)','amount','','number','required min=".01" step=".01"')+
   input('Vencimiento','due','','date','required')+
   input('Referencia única','reference','','text','required maxlength="180"');
  add=box('Añadir obligación',form('obligation',fields,'Registrar obligación'));
 }else add='<p class="c01-warning">Para añadir obligaciones es necesario un contrato activo.</p>';
 return '<p class="c01-muted">Una obligación es un compromiso económico registrado, no una factura fiscal emitida. Cobros, rectificaciones y contratos mantienen trazabilidad independiente.</p>'+
 (rows||'<div class="c01-empty">Sin obligaciones económicas</div>')+add;
}
function profitability(c){
 const x=C.ensure(c),cost=x.costs[C.period],p=C.profit(c,C.period);
 const figures=p?'<div class="c01-line"><span>Cobro neto del mes</span><strong>'+euro(p.received)+'</strong></div><div class="c01-line"><span>Coste directo</span><strong>'+euro(p.direct)+'</strong></div><div class="c01-line"><span>Trabajo imputado</span><strong>'+euro(p.labour)+'</strong></div><div class="c01-line"><strong>Contribución</strong><strong>'+euro(p.contribution)+'</strong></div><p class="c01-muted">'+(p.ratio===null?'Ratio no aplicable':(100*p.ratio).toFixed(1)+' % de margen sobre cobros')+'. No equivale al beneficio contable de la empresa.</p>':'<div class="c01-empty">Pendiente: no disponemos de costes y horas suficientes para estimar la contribución.</div>';
 return '<div class="c01-sectionheading"><h3>Análisis de contribución mensual</h3><label>Periodo <input type="month" id="c01Month" value="'+esc(C.period)+'"></label></div><div class="c01-grid">'+box('Resultado económico registrado',figures)+box('Costes y dedicación',form('cost',input('Costes directos (€)','direct',cost?cost.direct/100:'','number','required min="0" step=".01"')+input('Minutos de trabajo','minutes',cost?.minutes??'','number','required min="0" step="1"')+input('Coste interno / hora (€)','hourly',cost?cost.hourly/100:'','number','required min="0" step=".01"'),'Guardar costes'))+'</div>';
}
function intelligence(c){
 const x=C.ensure(c),items=C.issues().filter(a=>a.client.id===c.id);
 return '<div class="c01-grid">'+box('Acciones recomendadas','<p class="c01-muted">Prioridad basada en vencimientos, riesgo económico, seguimiento y oportunidades verificadas. No se contrata ningún servicio ni se envía un mensaje automáticamente.</p>'+(items.map(issueCard).join('')||'<div class="c01-empty">No hay actuaciones fundamentadas</div>'))+
 box('Evidencias y crecimiento','<p class="c01-muted">Solo mostramos oportunidades que tengan una fuente, estén aprobadas y no estén cubiertas por un servicio existente.</p>'+x.evidence.map(e=>'<div class="c01-line"><strong>'+esc(e.need)+'</strong>'+badge(e.approved?'Validada':'Pendiente',e.approved?'green':'amber')+'</div>').join('')+form('evidence','<label class="wide">Necesidad empresarial<textarea required maxlength="500" name="need"></textarea></label>'+input('Fuente verificable','source','','text','required maxlength="180"')+'<label>Servicio relacionado<select name="kind"><option value="video">Vídeo y publicidad</option><option value="managed">Gestión de redes</option><option value="project">Creación web</option><option value="self_service">Autoservicio IA</option><option value="maintenance">Mantenimiento</option></select></label><label class="wide"><input type="checkbox" name="approved"> Confirmo que la necesidad fue validada</label>','Registrar evidencia'))+'</div>';
}
function history(c){
 const x=C.ensure(c);
 const events=x.events.map(e=>'<div class="c01-event"><div><b>'+esc(e.label)+'</b><br><small>'+esc(e.date)+'</small></div></div>').join('');
 const tasks=data.tasks.filter(t=>t.clientId===c.id&&t.c01Action).map(t=>'<div class="c01-line"><strong>'+esc(t.title)+'</strong>'+badge(t.done?'Cerrada':'Pendiente',t.done?'green':'amber')+'</div>').join('');
 const left=box('Historial de acuerdos y actuaciones',(events||'<div class="c01-empty">Sin eventos</div>')+'<p class="c01-muted">Los movimientos anteriores permanecen al modificar acuerdos.</p>');
 const right=box('Tareas derivadas del diagnóstico',tasks||'<div class="c01-empty">Sin tareas derivadas</div>');
 return '<div class="c01-grid">'+left+right+'</div>';
}
function detailView(){
 const c=C.client();if(!c){el('c01Detail').innerHTML='<div class="c01-empty">Añade un cliente para comenzar</div>';return}
 const tabs=[['overview','Visión comercial'],['relationship','Relación y contactos'],['services','Servicios y contratos'],['receipts','Cobros'],['profitability','Rentabilidad'],['intelligence','Inteligencia'],['history','Historial']];
 const content={overview,relationship,services,receipts,profitability,intelligence,history};
 el('c01Detail').innerHTML='<div class="c01-overline">Expediente comercial unificado</div><div class="c01-sectionheading"><div><h2 style="font-size:21px;margin:6px 0">'+esc(c.name)+'</h2><p class="c01-muted">'+esc(c.sector)+' · '+C.ensure(c).services.length+' servicios registrados</p></div>'+badge(relationLabel(c),C.active(c).length?'green':c.relationshipType==='pro_bono'?'':'amber')+'</div><div class="c01-tabbar" role="tablist">'+tabs.map(([k,label])=>'<button class="c01-tab" role="tab" data-c01-tab="'+k+'" aria-selected="'+(C.tab===k)+'">'+label+'</button>').join('')+'</div><div role="tabpanel">'+content[C.tab](c)+'</div>';
}
C.render=function(){if(!el('c01Workspace'))return;summary();clientList();alerts();detailView()};
C.renderDetail=detailView;
C.renderList=clientList;
C.renderAlerts=alerts;
C.seed();
const mount=el('c01Workspace');
if(mount)mount.innerHTML='<div class="c01-operational"><aside class="c01-side"><section class="c01-paper"><div class="c01-sectionheading"><h2>Mis clientes</h2>'+badge('Cartera unificada')+'</div><input id="c01Filter" class="search" style="width:100%" placeholder="Buscar cliente, sector o servicio" aria-label="Buscar clientes"><div id="c01Clients"></div></section><section class="c01-paper" id="c01Alerts"></section></aside><div class="c01-paper" id="c01Detail"></div></div>';
const previous=window.renderCRM;
if(typeof previous==='function')window.renderCRM=function(){previous();C.render()};
C.render();
})();
