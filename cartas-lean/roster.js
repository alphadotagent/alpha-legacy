
import {classifyCsv} from './accreditation.js';
import {loadRoster,saveRoster,eraseRoster,emailFingerprint} from './stationery.js';
export function setupRoster(data,{byId,openImportedDraft,openHistory,onReview}){
 const $=byId, list=$('ingreso-lista'), selection=$('ingreso-evento');
 const events=data.events.filter(e=>e.status==='Antecedente');
 for(const e of events){const o=document.createElement('option');o.value=e.id;o.textContent=e.title;selection.append(o);}
 selection.value=events.some(e=>e.id==='yungay')?'yungay':events[0]?.id||'';
 let current=null,token=0,page=0,remembered=false;const pageSize=24;
 function emit(text){$('ingreso-aviso').textContent=text;}
 function cell(tag,text){const e=document.createElement(tag);e.textContent=text;return e;}
 function action(text,cb){const b=cell('button',text);b.type='button';b.addEventListener('click',cb);return b;}
 function field(label,value,max,cb){const l=cell('label',label),i=document.createElement('input');i.type='text';i.value=value;i.maxLength=max;i.addEventListener('input',()=>cb(i.value));l.append(i);return l;}
 function show(){
  list.replaceChildren();$('ingreso-incidencias').replaceChildren();if(!current){$('ingreso-resumen').textContent='';return;}
  const {stats,candidates,eventId}=current;const e=events.find(x=>x.id===eventId);if(!e)return;
  $('ingreso-resumen').textContent=stats.rows+' filas: '+stats.ready+' candidatos, '+stats.canceled+' canceladas, '+stats.absent+' sin check-in, '+stats.duplicates+' duplicadas y '+stats.review+' por revisar. Revisadas: '+candidates.filter(c=>c.approved).length+' de '+candidates.length+'.';
  if(current.issues?.length){const detail=cell('details','');detail.append(cell('summary','Ver filas para revisar (números de registro del CSV)'));const ul=cell('ul','');for(const incident of current.issues)ul.append(cell('li','Registro '+incident.row+': '+incident.reason));detail.append(ul);if(stats.review>current.issues.length)detail.append(cell('p','Se muestran las primeras '+current.issues.length+' observaciones.'));$('ingreso-incidencias').append(detail);}
  for(const person of candidates.slice(page*pageSize,(page+1)*pageSize)){
   const c=cell('article','');c.className='card';
   const s=cell('details','');s.append(cell('summary',person.name+(person.approved?' · asistencia revisada':' · por revisar')),cell('p',person.at+(person.manual?' · check-in manual':'')));
   const fields=cell('div','');fields.className='row';
   fields.append(field('Rol declarado',person.role,100,v=>{person.role=v;person.roleVerified=false;}),field('Aporte o recuerdo (no cita textual)',person.contribution,220,v=>person.contribution=v),field('Respaldo del rol',person.evidence,220,v=>{person.evidence=v;person.roleVerified=false;}));s.append(fields);
   if(person.approved)s.append(action(person.roleVerified?'Quitar validación del rol':'Validar rol por separado',async()=>{if(!person.roleVerified&&(!person.role.trim()||!person.evidence.trim())){emit('Agrega el rol y una evidencia antes de validarlo.');return;}const previous=person.roleVerified;person.roleVerified=!previous;try{await onReview(person,e,'confirm');if(remembered)await saveRoster(current.eventId,current);show();emit(person.roleVerified?'Rol respaldado, separado del check-in.':'Rol retirado. La asistencia se mantiene.');}catch{person.roleVerified=previous;show();emit('No pude confirmar el cambio de rol.');}}));
   s.append(action(person.approved?'Volver a pendiente':'Marcar asistencia revisada',async()=>{const mode=person.approved?'withdraw':'confirm',prev=person.approved;try{const record=await onReview(person,e,mode);person.approved=mode==='confirm';if(remembered)await saveRoster(current.eventId,current);show();emit(record?(person.approved?'Asistencia validada. Serie local '+record.serial+'.':'Validación retirada; se conserva la serie.'):('Sin serie activa.'));}catch{person.approved=prev;show();emit('No se pudo confirmar la escritura local. Revisa el listado antes de repetir.');}}));
   if(person.identityRef)s.append(action("Ver coincidencias en otros eventos",()=>openHistory(person.identityRef,current)));
   if(person.approved){
    s.append(action('Preparar diploma',()=>openImportedDraft(person,e,'diploma')));
    if(e.id==='yungay'){const a=cell('a',' Medalla de muestra');a.href='./medalla-yungay.png';a.download='Medalla-AI-Day-Barrio-Yungay-2026.png';s.append(a);}
   }
   c.append(s);list.append(c);
  }
  if(candidates.length>pageSize){
   const bar=cell('div','');bar.className='row';
   if(page>0)bar.append(action('Anterior',()=>{page--;show();}));
   bar.append(cell('span','Página '+(page+1)+' de '+Math.ceil(candidates.length/pageSize)));
   if((page+1)*pageSize<candidates.length)bar.append(action('Siguiente',()=>{page++;show();}));
   list.append(bar);
  }
 }
 function reset(){token++;remembered=false;current=null;page=0;$('ingreso-csv').value='';show();}
 selection.addEventListener('change',()=>{if(current&&!window.confirm('¿Cambiar de evento y dejar esta vista? Guarda los cambios si quieres conservarlos.')){selection.value=current.eventId;return;}reset();emit('Evento seleccionado.');});
 $('ingreso-csv').addEventListener('change',async()=>{
  const file=$('ingreso-csv').files[0];if(!file)return;const eventId=selection.value;
  if(!eventId){emit('Selecciona el evento primero.');return;}
  if(file.size>2*1024*1024){emit('El CSV debe pesar menos de 2 MB.');return;}
  if(current&&!window.confirm('¿Reemplazar la lista cargada en esta vista?')){$('ingreso-csv').value='';return;}
  const job=++token;
  try{const bytes=await file.arrayBuffer();let raw;try{raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{raw=new TextDecoder('windows-1252').decode(bytes);}
  const matches=new Map();const result=classifyCsv(raw,eventId==='yungay'?'2026-12-11':null,(id,mail)=>matches.set(id,mail));raw='';const withMail=result.candidates.filter(p=>matches.has(p.id));let linkError=false;if(withMail.length){try{await Promise.all(withMail.map(async person=>{const ref=await emailFingerprint(matches.get(person.id));if(ref)person.identityRef=ref;}));}catch{linkError=true;}finally{matches.clear();}}if(job!==token)return;current={eventId,...result};remembered=false;page=0;show();emit(linkError?'Candidatos disponibles; este navegador no pudo vincular correos.':'Candidatos disponibles para revisar. No se guarda el CSV ni el correo en claro.');}
  catch(err){if(job===token)emit(err.message||'No pude leer el CSV.');}finally{if(job===token)$('ingreso-csv').value='';}
 });
 $('ingreso-guardar').addEventListener('click',async()=>{if(!current){emit('No hay lista cargada.');return;}try{await saveRoster(current.eventId,current);remembered=true;emit('Lista guardada solo en este navegador, sin correos ni teléfonos.');}catch{emit('No se pudo guardar la lista en este navegador.');}});
 $('ingreso-cargar').addEventListener('click',async()=>{if(current&&!window.confirm('¿Reemplazar la lista en pantalla por la copia guardada?'))return;const eventId=selection.value,job=++token;try{const saved=await loadRoster(eventId);if(job!==token)return;if(!saved){emit('Este evento no tiene una lista guardada.');return;}current=saved;remembered=true;page=0;show();emit('Lista local recuperada.');}catch{emit('No se pudo recuperar la lista local.');}});
 $('ingreso-borrar').addEventListener('click',async()=>{const eventId=selection.value;if(!eventId||!window.confirm('¿Borrar la lista guardada de este evento en este navegador?'))return;try{await eraseRoster(eventId);if(selection.value===eventId){reset();emit('Lista local borrada. No se modificó el CSV original.');}}catch{emit('No se pudo confirmar el borrado.');}});
}

