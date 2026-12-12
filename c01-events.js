/* C01 native portfolio actions; every action is explicit and stays local to the demo. */
(function(){
'use strict';
const C=window.C01,root=document.getElementById('c01Workspace');if(!C||!root)return;
const value=(f,k)=>String(f.get(k)||'').trim();
const locate=id=>C.ensure(C.client()).services.find(s=>s.id===id);
const notify=(c,message)=>{C.record(c,message);toast('Guardado en la simulación local')};
const invalid=msg=>{throw Error(msg)};
root.addEventListener('input',e=>{if(e.target.id==='c01Filter')C.renderList();if(e.target.id==='c01Month'&&e.target.value){C.period=e.target.value;C.renderDetail()}});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.c01Client){C.selected=String(b.dataset.c01Client);C.tab='overview';C.render();return}
 if(b.dataset.c01Tab){C.tab=b.dataset.c01Tab;C.renderDetail();return}
 const a=b.dataset.c01Action,id=b.dataset.c01Id,c=C.client(),x=C.ensure(c);
 if(!a)return;
 try{
 if(a==='client'){C.selected=String(id);C.tab='overview';C.render();return}
 if(a==='tab'){C.tab=id;C.renderDetail();return}
 if(a==='filter'){C.filter=id;C.renderAlerts();return}
 if(a==='task'){C.makeTask(id);return}
 const service=locate(id);if(!service)invalid('Servicio no disponible');
 if(a==='pause'&&service.status==='active')service.status='paused';
 else if(a==='resume'&&service.status==='paused')service.status='active';
 else if(a==='end'&&['active','paused'].includes(service.status)){if(!confirm('¿Finalizar el contrato? Las obligaciones y su historial permanecerán registrados.'))return;service.status='ended';service.end=C.today()}
 else if(a==='reject'&&service.status==='proposed')service.status='declined';
 else invalid('Transición contractual no permitida');
 notify(c,'Servicio '+service.name+': '+service.status);
 }catch(err){alert(err.message)}
});
root.addEventListener('submit',e=>{
 const form=e.target;if(!(form instanceof HTMLFormElement)||!form.dataset.c01Form)return;
 e.preventDefault();const kind=form.dataset.c01Form,f=new FormData(form),c=C.client(),x=C.ensure(c),today=C.today();
 try{
 if(kind==='relation'){const newKind=value(f,'relationshipType');if(!['lead','client','pro_bono','internal'].includes(newKind))invalid('Relación inválida');if(['internal','pro_bono'].includes(newKind)&&x.obligations.length)invalid('No se puede reclasificar una relación con obligaciones económicas sin revisión');c.relationshipType=newKind;c.website=value(f,'website');x.owner=value(f,'owner');x.review=value(f,'review');x.joined=value(f,'joined');x.paymentMethod=value(f,'paymentMethod');x.notes=value(f,'notes');c.goal=value(f,'goal');notify(c,'Ficha comercial, contacto y seguimiento actualizados')}
 else if(kind==='contact'){const name=value(f,'name');if(!name)invalid('Indica el contacto');x.contacts.push({id:C.id(),name,role:value(f,'role'),email:value(f,'email'),phone:value(f,'phone')});notify(c,'Contacto registrado: '+name)}
 else if(kind==='contactEdit'){const contact=x.contacts.find(z=>z.id===value(f,'contactId'));if(!contact)invalid('Contacto no disponible');contact.name=value(f,'name');contact.role=value(f,'role');contact.email=value(f,'email');contact.phone=value(f,'phone');if(!contact.name)invalid('Nombre obligatorio');notify(c,'Contacto modificado: '+contact.name)}
 else if(kind==='service'){const name=value(f,'name');if(!name)invalid('Indica el servicio');x.services.push({id:C.id(),name,modality:value(f,'modality'),billing:value(f,'billing'),status:'proposed',amount:null,agreement:null,start:null,end:null});notify(c,'Propuesta registrada, sin contratación: '+name)}
 else if(kind==='activate'){const s=locate(value(f,'service'));if(!s||s.status!=='proposed')invalid('Propuesta no disponible');const amount=C.parse(value(f,'amount')),reference=value(f,'reference'),start=value(f,'start');if(!reference||!start||value(f,'end')&&value(f,'end')<start)invalid('Datos contractuales inválidos');s.status='active';s.amount=amount;s.agreement=reference;s.start=start;s.end=value(f,'end')||null;x.review=value(f,'review')||x.review;notify(c,'Acuerdo contratado: '+s.name+' · '+C.eur(amount)+' · '+reference)}
 else if(kind==='revise'){const s=locate(value(f,'service'));if(!s||!['active','paused'].includes(s.status))invalid('Acuerdo no revisable');const amount=C.parse(value(f,'amount')),reference=value(f,'reference'),start=value(f,'start');if(!reference||reference===s.agreement||!start||start<s.start)invalid('Se exige una nueva referencia y fecha válida');s.status='ended';s.end=start;x.services.push({...s,id:C.id(),status:'active',amount,agreement:reference,start,end:null,supersedes:s.id});notify(c,'Nueva versión acordada: '+s.name+' · '+C.eur(amount)+' · '+reference)}
 else if(kind==='obligation'){const s=locate(value(f,'service'));if(!s||s.status!=='active')invalid('No existe acuerdo activo');const amount=C.parse(value(f,'amount')),reference=value(f,'reference'),due=value(f,'due');if(!amount||!reference||!due||x.obligations.some(o=>o.reference===reference))invalid('Obligación incompleta o referencia duplicada');x.obligations.push({id:C.id(),service:s.id,amount,reference,due});notify(c,'Obligación registrada: '+reference+' · '+C.eur(amount))}
 else if(kind==='payment'){const o=x.obligations.find(o=>o.id===value(f,'obligation'));if(!o)invalid('Obligación no disponible');const amount=C.parse(value(f,'amount')),date=value(f,'date'),reference=value(f,'reference');if(!amount||amount>C.pending(c,o)||!date||date>today||!reference||x.receipts.some(r=>r.reference===reference))invalid('Cobro excesivo, futuro o sin referencia única');x.receipts.push({id:C.id(),obligation:o.id,amount,date,reference});notify(c,'Cobro recibido: '+reference+' · '+C.eur(amount))}
 else if(kind==='adjust'){const r=x.receipts.find(r=>r.id===value(f,'receipt'));if(!r)invalid('Cobro no disponible');const amount=C.parse(value(f,'amount')),date=value(f,'date'),reference=value(f,'reference');if(!amount||amount>C.netReceipt(c,r)||!date||date<r.date||date>today||!reference||x.adjustments.some(a=>a.reference===reference))invalid('Rectificación superior al saldo o sin documentación');x.adjustments.push({id:C.id(),receipt:r.id,amount,date,reference,kind:value(f,'kind')});notify(c,'Rectificación: '+reference+' · '+C.eur(amount))}
 else if(kind==='cost'){const direct=C.parse(value(f,'direct')),minutes=Number(value(f,'minutes')),hourly=C.parse(value(f,'hourly'));if(!Number.isSafeInteger(minutes)||minutes<0||minutes>1000000)invalid('Minutos inválidos');x.costs[C.period]={direct,minutes,hourly};notify(c,'Costes y trabajo registrados para '+C.period)}
 else if(kind==='evidence'){const need=value(f,'need'),source=value(f,'source');if(!need||!source)invalid('Añade necesidad y fuente');x.evidence.push({id:C.id(),need,source,kind:value(f,'kind'),approved:f.get('approved')==='on'});notify(c,'Necesidad documentada: '+need)}
 }catch(err){alert(err.message||'Operación no válida')}
});
})();
