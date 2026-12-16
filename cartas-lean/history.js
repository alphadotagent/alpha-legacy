
import {emailFingerprint,loadAllRosters,loadProfileNote,saveProfileNote,eraseProfileNote} from './stationery.js';
const node=(tag,s)=>{const x=document.createElement(tag);if(s)x.textContent=s;return x;};
function field(label,max,value=''){const l=node('label',label), i=node('input');i.type='text';i.value=value;i.maxLength=max;l.append(i);return [l,i];}
export function historyRows(rosters,ref){return rosters.flatMap(r=>r.candidates.filter(c=>c.identityRef===ref).map(c=>({eventId:r.eventId,name:c.name,approved:c.approved,role:c.role,contribution:c.contribution,evidence:c.evidence}))); }
export function setupHistory(data,{byId}){
 const $=byId, output=$('historial-resultados'),notice=$('historial-aviso');
 let search=0;
 async function showHistory(ref,current){
  const attempt=++search;output.replaceChildren();notice.textContent='Buscando coincidencias en listas locales…';
  try{
   let list=await loadAllRosters();if(current){list=list.filter(x=>x.eventId!==current.eventId);list.push(current);}
   const rows=historyRows(list,ref);const saved=await loadProfileNote(ref)||{summary:'',awards:[]};if(attempt!==search)return;
   notice.textContent=rows.length?rows.length+' registros relacionados por correo. Revisa la identidad antes de consolidar.':'No hay coincidencias en las listas guardadas de este navegador.';
   if(!rows.length)return;
   const names=new Set(rows.map(r=>r.name.toLowerCase().trim()));
   if(names.size>1)output.append(node('p','Un mismo correo aparece con nombres distintos. No asumir que es una sola persona.'));
   const ul=node('ul');for(const r of rows){const e=data.events.find(e=>e.id===r.eventId);const l=node('li',(e?.title||r.eventId)+' · '+r.name+' · '+(r.approved?'asistencia revisada':'asistencia pendiente')+(r.role&&r.evidence?' · Rol registrado: '+r.role:''));if(r.contribution)l.append(node('p','Aporte anotado: '+r.contribution+(r.evidence?' · Respaldo: '+r.evidence:' · por respaldar')));ul.append(l);}output.append(ul);
   if(names.size>1)return;
   const box=node('div');box.className='card';box.append(node('h3','Notas del perfil y reconocimientos externos'));
   const [sl,si]=field('Trayectoria o formación (nota de revisión)',300,saved.summary);box.append(sl);const awards=node('ul');box.append(awards);let currentAwards=Array.isArray(saved.awards)?saved.awards.slice(0,20):[];
   function render(){awards.replaceChildren();for(const [i,r] of currentAwards.entries()){const li=node('li',r.title+' · '+r.issuer+' · '+r.status+(r.year?' · '+r.year:'')+(r.source?' · Fuente: '+r.source:''));const rm=node('button','Quitar');rm.type='button';rm.addEventListener('click',()=>{currentAwards.splice(i,1);render();});li.append(rm);awards.append(li);}}
   render();const form=node('form');form.className='row';const [tl,ti]=field('Reconocimiento o convocatoria',140),[il,ii]=field('Organización externa',100),[yl,yi]=field('Año o fecha',40),[ulab,ui]=field('Referencia o fuente',200);ti.required=true;ii.required=true;const st=node('select');const stateLabel=node('label','Estado');for(const v of ['Postulación','Nominación reportada','Premio reportado','Premio con respaldo revisado']){const o=node('option',v);o.value=v;st.append(o);}stateLabel.append(st);const add=node('button','Agregar reconocimiento');add.type='submit';form.append(tl,il,yl,ulab,stateLabel,add);
   form.addEventListener('submit',event=>{event.preventDefault();if(currentAwards.length>=20){notice.textContent='Límite de 20 reconocimientos por perfil local.';return;}if(!ti.value.trim()||!ii.value.trim())return;if(st.value==='Premio con respaldo revisado'&&!ui.value.trim()){notice.textContent='Agrega una fuente para marcar un premio como revisado.';return;}currentAwards.push({title:ti.value.trim(),issuer:ii.value.trim(),year:yi.value.trim(),source:ui.value.trim(),status:st.value});form.reset();render();notice.textContent='Nota añadida; guarda el perfil para conservarla.';});
   const save=node('button','Guardar notas aquí');save.type='button';save.addEventListener('click',async()=>{try{await saveProfileNote(ref,{summary:si.value.trim(),awards:currentAwards});notice.textContent='Notas guardadas solo en este navegador.';}catch{notice.textContent='No se pudieron guardar las notas.';}});
   const remove=node('button','Borrar notas guardadas');remove.type='button';remove.addEventListener('click',async()=>{if(!window.confirm('¿Borrar las notas de este perfil local?'))return;try{await eraseProfileNote(ref);await showHistory(ref,current);notice.textContent='Notas locales eliminadas. Las listas de asistencia no cambiaron.';}catch{notice.textContent='No se pudo confirmar el borrado.';}});
   box.append(form,save,remove);output.append(box);
  }catch{if(attempt===search)notice.textContent='No se pudo leer el historial en este navegador.';}
 }
 $('historial-form').addEventListener('submit',async e=>{e.preventDefault();const input=$('historial-mail'),email=input.value;input.value='';try{const ref=await emailFingerprint(email);if(!ref){notice.textContent='Escribe un correo válido.';return;}await showHistory(ref);}catch{notice.textContent='No se pudo hacer la búsqueda privada en este navegador.';}});
 return (ref,current)=>{showHistory(ref,current);window.location.hash='historial';$('historial').hidden=false;$('historial').scrollIntoView();};
}

