import {firebaseEnabled,firebaseClient,queueCandidate,reviewCandidate,issueCandidate,withdrawSerial} from './firebase-registry.js';
import {classifyCsv} from './accreditation.js';
const $=id=>document.getElementById(id);
const el=(tag,label)=>{const e=document.createElement(tag);if(label)e.textContent=label;return e;};
const say=(s,error=false)=>{$('cloud-status').textContent=s;$('cloud-status').classList.toggle('error',error);};
const action=(label,handler,primary=false)=>{const b=el('button',label);b.type='button';if(primary)b.className='primary';b.addEventListener('click',async()=>{b.disabled=true;try{await handler();}catch{say('No se pudo completar la operación en Firebase. No se confirmó el cambio. Comprueba tu conexión y acceso.',true);}finally{b.disabled=false;}});return b;};
const publicUrl=s=>new URL('./revisar.html?serie='+encodeURIComponent(s),location.href).href;
let api,claims={},events=[],batch=[],readVersion=0;
const recent=e=>['Antecedente','Muestra'].includes(e.status);
function option(select,id,title){const o=el('option',title);o.value=id;select.append(o);}
function showTools(){const admin=claims.legacyAdmin===true;const assigned=claims.legacyReviewer===true&&typeof claims.legacyEvent==='string'?claims.legacyEvent:null;
 $('cloud-tools').hidden=!(admin||assigned);$('cloud-intake').hidden=!admin;$('cloud-role').textContent=admin?'Administración':'Revisión de un evento';
 if(!admin&&!assigned){say('La cuenta no tiene permisos para administrar ni revisar eventos.',true);return;}
 const source=admin?events.filter(recent):events.filter(e=>e.id===assigned);
 const fallback=assigned&&!source.length?[{id:assigned,title:assigned}]:source;
 for(const target of ['cloud-filter','firebase-event']){$(target).replaceChildren();for(const e of fallback)option($(target),e.id,e.title);}
 if(admin&&fallback.some(e=>e.id==='yungay'))$('cloud-filter').value=$('firebase-event').value='yungay';
 say('Firebase conectado. Revisa los candidatos antes de emitir.');
 loadList().catch(()=>say('No se pudo leer el evento en Firebase.',true));
}
async function loadList(){
 const id=$('cloud-filter').value;if(!id)return;
 const version=++readVersion,{fire,db}=api;const rows=$('cloud-list');rows.replaceChildren(el('p','Consultando Firebase…'));
 const q=fire.query(fire.collection(db,'reviewQueue'),fire.where('eventId','==',id),fire.limit(200));
 const result=await fire.getDocsFromServer(q);if(version!==readVersion)return;
 rows.replaceChildren();if(result.empty){rows.append(el('p','No hay candidatos guardados para este evento.'));return;}
 for(const doc of result.docs.sort((a,b)=>(b.data().updatedAt?.seconds||0)-(a.data().updatedAt?.seconds||0))){
  const d=doc.data(),item=el('article');item.className='card';const state=el('span',({pending:'Pendiente',reviewed:'Revisado, sin serie',issued:'Serie asignada'})[d.status]||d.status);state.className='ink-status';
  item.append(state,el('h3',d.name),el('p',d.eventName+' · '+d.role));
  if(d.status==='pending'){
   const roleLabel=el('label','Rol comprobado ');const role=el('input');role.maxLength=120;role.value=d.role;roleLabel.append(role);
   const evLabel=el('label','Evidencia de asistencia o rol ');const ev=el('textarea');ev.maxLength=1200;evLabel.append(ev);
   const form=el('div');form.className='stack';form.append(roleLabel,evLabel,action('Confirmar revisión',async()=>{if(!role.value.trim()||!ev.value.trim()){say('Completa el rol y su respaldo antes de revisar.',true);return;}await reviewCandidate(doc.id,{role:role.value.trim(),evidence:ev.value.trim()});say('Revisión guardada. Aún no se emitió una serie.');await loadList();},true));item.append(form);
  }
  if(claims.legacyAdmin&&d.status==='reviewed')item.append(action('Emitir serie',async()=>{await issueCandidate(doc.id);say('Serie confirmada por Firebase.');await loadList();},true));
  if(d.status==='issued'){
   const bar=el('div');bar.className='led-actions';const link=el('a','Consultar serie');link.className='action-link';link.href=publicUrl(d.serial);
   item.append(el('p',d.serial),bar);bar.append(link);
   if(claims.legacyAdmin){
    bar.append(action('Guardar diploma en PDF',async()=>{const snap=await fire.getDocFromServer(fire.doc(db,'registry',d.serial));const x=snap.data();if(!x||x.projection.status!=='confirmed'){say('La serie está retirada o no pudo confirmarse. No se generó el diploma.',true);return;}$('paper-name').textContent=x.name;$('paper-event').textContent=x.eventName;$('paper-role').textContent='Rol: '+x.role;$('paper-code').textContent=d.serial;$('paper-link').textContent=publicUrl(d.serial);window.print();}));
    const holder=el('span');const reveal=action('Opciones de retiro',()=>{holder.replaceChildren(el('span','El retiro no se puede deshacer. '),action('Confirmar retiro',async()=>{await withdrawSerial(d.serial);say('Serie retirada. La consulta conserva su estado.');await loadList();}),action('Cancelar',()=>{holder.replaceChildren();}));});bar.append(reveal,holder);
   }
  }
  rows.append(item);
 }
}
async function main(){
 if(!firebaseEnabled){say('Este entorno aún no tiene un proyecto Firebase configurado. No se guardó ni se emitió nada.',true);return;}
 api=await firebaseClient();
 const res=await fetch('./data.json',{cache:'no-cache'});if(!res.ok)throw Error('Eventos no disponibles');events=(await res.json()).events;
 api.auth.onAuthStateChanged(api.session,async user=>{if(!user){claims={};$('cloud-login').hidden=false;$('cloud-tools').hidden=true;say('Inicia sesión con una cuenta del equipo.');return;}$('cloud-login').hidden=true;try{claims=(await api.auth.getIdTokenResult(user)).claims;showTools();}catch{say('No pude confirmar los permisos de la cuenta.',true);}});
 $('login-form').addEventListener('submit',async ev=>{ev.preventDefault();try{await api.auth.signInWithEmailAndPassword(api.session,$('login-email').value.trim(),$('login-password').value);}catch{say('No se pudo iniciar sesión. Revisa tus datos o consulta al administrador.',true);}finally{$('login-password').value='';}});
 $('cloud-logout').addEventListener('click',()=>api.auth.signOut(api.session));$('cloud-filter').addEventListener('change',()=>loadList().catch(()=>say('No se pudo leer el evento en Firebase.',true)));
 $('cloud-reload').addEventListener('click',()=>loadList().catch(()=>say('No se pudo leer el evento en Firebase.',true)));
 $('firebase-event').addEventListener('change',()=>{batch=[];$('firebase-csv').value='';$('cloud-add').disabled=true;$('firebase-preview').textContent='Vuelve a elegir el CSV para este evento.';});
 $('firebase-csv').addEventListener('change',async()=>{batch=[];$('cloud-add').disabled=true;const file=$('firebase-csv').files[0];if(!file)return;if(file.size>2*1024*1024){$('firebase-preview').textContent='El CSV debe pesar menos de 2 MB.';return;}
 const eventId=$('firebase-event').value;try{const text=await file.text();if(eventId!==$('firebase-event').value)return;const parsed=classifyCsv(text,eventId==='yungay'?'2026-12-11':null);batch=parsed.candidates.map(x=>x.name);const t=parsed.stats;$('firebase-preview').textContent=t.ready+' candidatos, '+t.duplicates+' duplicadas, '+t.absent+' sin check-in, '+t.canceled+' canceladas, '+t.review+' por revisar.';$('cloud-add').disabled=!batch.length;}catch(e){$('firebase-preview').textContent=e.message||'No pude leer el CSV.';}});
 $('cloud-add').addEventListener('click',async()=>{
  const event=events.find(e=>e.id===$('firebase-event').value);if(!event||!batch.length)return;const queue=[...batch];$('cloud-add').disabled=true;let created=0,duplicates=0,failed=0;
  for(const name of queue){try{const r=await queueCandidate(event,name);if(r.duplicate)duplicates++;else created++;}catch{failed++;}}
  $('firebase-preview').textContent=created+' guardados para revisión, '+duplicates+' ya existentes sin cambios y '+failed+' sin confirmar.';$('cloud-add').disabled=!failed;if(!failed)batch=[];
  $('cloud-filter').value=event.id;loadList().catch(()=>say('No se pudo recargar el listado.',true));
 });
}
main().catch(()=>say('No se pudo conectar a Firebase. No se confirmó ningún cambio.',true));

