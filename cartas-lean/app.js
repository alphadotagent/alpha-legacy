import {editorialSubject,importedSubject,transition} from './registry.js';
import {readRegistry,writeRegistry,loadAllRosters} from './stationery.js';
import {setupSerial,serialResult} from './series.js';
import {setupRecommendation} from './recommendation.js';
import {setupHistory} from './history.js';
import {setupRoster} from './roster.js';
import {buildDiploma,loadMarks,saveMarks,eraseMarks} from './stationery.js';
import {settings} from './config.js';
const $=id=>document.getElementById(id);
const element=(tag,s)=>{const x=document.createElement(tag);if(s)x.textContent=s;return x;};
const link=(s,href)=>{const a=element('a',s);a.href=href;if(/^https:\/\//.test(href)){a.target='_blank';a.rel='noopener noreferrer';}return a;};
const button=(s,fn)=>{const b=element('button',s);b.type='button';b.addEventListener('click',fn);return b;};
const types={interes:'Carta de interés',participacion:'Carta de participación',diploma:'Diploma de participación',recomendacion:'Carta de recomendación'};
export function lookupDemo(query,sample){return serialResult(query,sample).kind==='demo'?sample:null;}
export function makeDraft(e,type,contributionType=""){
 const sign='\n\nAtentamente,';
 if(type==='participacion')return '[Nombre o institución]\n\nPor medio de esta carta dejamos constancia de que [persona] participó en «'+e.title+'» el [fecha verificada], como [rol]. Su aporte consistió en [acción o entregable], respaldado por [evidencia o responsable].'+sign;
 if(type==='diploma')return 'Se deja constancia de la participación de:\n\n[Nombre y apellido]\n\nen «'+e.title+'» el [fecha verificada], como [rol].\n\n[Indicar respaldo de participación. Si aplica, completar formación y período comprobados.]';
 if(type==='recomendacion')return 'A quien corresponda:\n\nRecomiendo a [persona] para [destino]. En «'+e.title+'», su aporte fue [acción comprobable] y se respaldó con [evidencia]. Valoro especialmente [razón que conecta ese aporte con el destino].'+sign;
 return 'Hola [nombre]:\n\nEstamos explorando «'+e.title+'». '+e.story+'\n\n¿Les interesa participar? Tipo de aporte: '+(contributionType||'[por definir]')+'. Indiquen el aporte concreto, responsable, fechas tentativas y condiciones. Esta carta no compromete fechas, recursos ni participación.'+sign;
}
let data,recEditor,lastDraft='',currentTitle=types.interes,currentSignoff=null,currentSerial=null;
const externalRefs=new Map();
export function proofUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
const urls={firma:null,timbre:null};
const marks={firma:null,timbre:null};
const epochs={firma:0,timbre:0};
let pendingDraft=null;
function showEditor(){if(window.location.hash!=='#editor')window.location.hash='editor';$('editor').hidden=false;}
function draftFeedback(text,kind='info'){const x=$('generar-aviso');x.textContent=text;x.dataset.kind=kind;x.hidden=!text;}
function clearReplace(){pendingDraft=null;$('reemplazo-borrador').hidden=true;}
function requestDraftChange(action){
 if($('texto').value!==lastDraft&&$('texto').value.trim()){
  pendingDraft=action;showEditor();$('reemplazo-borrador').hidden=false;
  draftFeedback('Tienes cambios en el documento actual. No se ha reemplazado.');
  $('reemplazo-borrador').scrollIntoView({block:'nearest'});$('mantener-borrador').focus({preventScroll:true});return;
 }
 clearReplace();action();
}
function showGenerated(title,body,signoff=null,serial=null,{reveal=true}={}){
 currentTitle=title;currentSignoff=signoff;currentSerial=serial;$('texto').value=lastDraft=body;
 $('documento-actual').textContent=title+' · Borrador';$('aviso').textContent='';
 if(reveal){draftFeedback('Borrador generado. Ahora puedes editarlo, copiarlo o guardar el PDF.','ok');$('texto').focus({preventScroll:true});$('texto').scrollIntoView({block:'nearest'});}
}
function selectEvent(id,type){requestDraftChange(()=>{$('evento-carta').value=id;if(type)$('tipo-carta').value=type;showEditor();generate({alreadyConfirmed:true});});}
function generate({initial=false,alreadyConfirmed=false}={}){
 const type=$('tipo-carta').value,e=data.events.find(x=>x.id===$('evento-carta').value);
 recEditor.toggle(type==='recomendacion');
 if(type==='recomendacion'){
  const result=recEditor.compose();
  if(!result.ok){
   clearReplace();
   draftFeedback('Falta completar: '+result.missing.join(', ')+'. El texto de abajo no cambió.','error');
   const targets={nombre:'recom-name',destino:'recom-purpose',aporte:'recom-contribution'};
   const first=$(targets[result.missing[0]]);if(first){first.focus({preventScroll:true});first.scrollIntoView({block:'nearest'});}return false;
  }
  const apply=()=>showGenerated(types[type],result.text,result.signoff,null,{reveal:!initial});
  if(initial||alreadyConfirmed)apply();else requestDraftChange(apply);return true;
 }
 if(!e){clearReplace();draftFeedback('Elige un evento para preparar este documento.','error');$('evento-carta').focus();return false;}
 const apply=()=>showGenerated(types[type],makeDraft(e,type,$('tipo-aporte').value),null,null,{reveal:!initial});
 if(initial||alreadyConfirmed)apply();else requestDraftChange(apply);return true;
}

function drawEvents(){const f=$('filtro-evento').value;const items=data.events.filter(e=>f==='all'||e.status===f);$('n-eventos').textContent=items.length+' eventos';$('eventos-lista').replaceChildren();for(const e of items){const x=element('article');x.className='card';x.id='evt-'+e.id;const state=element('div',e.status+' · '+(e.date||e.month));state.className='badge';const d=element('details');d.append(element('summary','Leer su historia'),element('h3',e.hook),element('p',e.story));if(e.next)d.append(element('p','Por confirmar: '+e.next));if(e.url)d.append(link('Ver fuente',e.url));for(const p of data.persons.filter(k=>k.records.some(r=>r.event===e.id)))d.append(element('br'),link('Ver perfil: '+p.name,'#perfil-'+p.id));x.append(state,element('h3',e.title),d,button('Preparar carta',()=>selectEvent(e.id)));$('eventos-lista').append(x);}}
function drawProfiles(){for(const p of data.persons){const x=element('article');x.className='card';x.id='perfil-'+p.id;x.append(element('h3',p.name),element('p',p.role),element('p',p.story));const ul=element('ul');for(const r of p.records){const li=element('li');const e=data.events.find(x=>x.id===r.event);const a=link(e.title,'#evt-'+e.id);a.addEventListener('click',()=>{$('filtro-evento').value='all';drawEvents();const z=$('evt-'+e.id);z.querySelector('details').open=true;});li.append(a,document.createTextNode(': '+r.role+' — '+r.status+'. '));if(r.source)li.append(link('Fuente',r.source));ul.append(li);}if(p.trajectory)x.append(element('p',p.trajectory));if(p.opportunities?.length){const list=element('ul');for(const o of p.opportunities)list.append(element('li',o.title+' · '+o.host+' · '+o.status));x.append(element('h4','Postulaciones y destino de carta'),list);}if(p.recognitions?.length){const awards=element('ul');for(const item of p.recognitions)awards.append(element('li',item.title+' · '+item.issuer+' · '+item.status));x.append(element('h4','Reconocimientos externos y convocatorias'),awards);}x.append(profileKit(p));if(p.letterSource){x.append(link(p.letterLabel,p.letterSource),element('p','El original está en Drive. Este editor genera una versión breve para adaptar.'));}x.append(ul);$('perfiles').append(x);}}
function setImage(key,src){if(urls[key])URL.revokeObjectURL(urls[key]);urls[key]=src;for(const id of ['vista-'+key,'papel-'+key]){const img=$(id);if(src)img.src=src;else img.removeAttribute('src');img.hidden=!src;}}
function readImage(key){const input=$(key),f=input.files[0];if(!f)return;if(!['image/png','image/jpeg'].includes(f.type)||f.size>settings.maxImageBytes){$('aviso').textContent='Usa PNG o JPG de hasta 5 MB.';input.value='';return;}const loading=++epochs[key];const src=URL.createObjectURL(f);const img=new Image();img.onload=()=>{if(loading!==epochs[key]){URL.revokeObjectURL(src);return;}marks[key]=f;setImage(key,src);$('aviso').textContent='Imagen añadida localmente.';};img.onerror=()=>{URL.revokeObjectURL(src);input.value='';$('aviso').textContent='No se pudo leer la imagen.';};img.src=src;}
async function start(){const r=await fetch(settings.dataUrl,{cache:'no-cache'});if(!r.ok)throw new Error('data');data=await r.json();$('brand').textContent='Alpha Legacy · '+settings.organization+' · '+settings.modeLabel;$('footer').textContent=settings.organization+' · Validador previsto: '+settings.validator+' · sin emisión oficial';for(const e of data.events){const o=element('option',e.title);o.value=e.id;$('evento-carta').append(o);}recEditor=setupRecommendation(data,settings,$);drawEvents();drawProfiles();generate({initial:true});$('tipo-carta').addEventListener('change',()=>{clearReplace();recEditor.toggle($('tipo-carta').value==='recomendacion');draftFeedback('Pulsa Generar borrador para aplicar el tipo seleccionado.');});$('filtro-evento').addEventListener('change',drawEvents);$('generar').addEventListener('click',()=>generate());$('mantener-borrador').addEventListener('click',()=>{clearReplace();draftFeedback('Se conservó tu texto.');$('texto').focus({preventScroll:true});});$('confirmar-borrador').addEventListener('click',()=>{const change=pendingDraft;clearReplace();if(change)change();});for(const key of Object.keys(urls))$(key).addEventListener('change',()=>readImage(key));$('limpiar').addEventListener('click',()=>{for(const key of Object.keys(urls)){epochs[key]++;$(key).value='';marks[key]=null;setImage(key,null);}$('aviso').textContent='Imágenes retiradas.';});$('copiar-actual').addEventListener('click',async()=>{const body=$('texto').value.trim();if(!body){$('aviso').textContent='No hay texto para copiar.';return;}const signoff=currentSignoff===null?settings.signer:currentSignoff;try{await navigator.clipboard.writeText([body,signoff].filter(Boolean).join('\n\n'));$('aviso').textContent='Borrador copiado con sus datos de firma, sin imágenes.';}catch{$('texto').focus();$('texto').select();$('aviso').textContent='Texto seleccionado. Usa tu comando de copiar.';}});$('imprimir').addEventListener('click',()=>{if(!$('texto').value.trim()){$('aviso').textContent='Genera o escribe el documento antes de imprimir.';return;}$('paper').classList.toggle('diploma',currentTitle===types.diploma);$('papel-brand').textContent=settings.organization+' · Alpha Legacy';$('papel-serie').textContent=currentSerial?'Validado por Alpha Docere · Nivel 2.0. Serie: '+currentSerial+' · consulta disponible en este navegador.':'Borrador · sin serie emitida';$('papel-titulo').textContent=currentTitle;$('papel-texto').textContent=$('texto').value;$('papel-firmante').textContent=currentSignoff===null?settings.signer:currentSignoff;window.print();});try{await loadRegistry(data);}catch{$('validados-aviso').textContent='No se pudo abrir el registro local en este navegador.';} const serialUI=setupSerial(data,{byId:$,createLink:link,externalRefs,lookupLocal:s=>registryCache.find(x=>x.serial===s)});setupAdminViews(data);showRegistry(data,serialUI);$('vincular-form').addEventListener('submit',e=>{e.preventDefault();const record=lookupDemo($('ref-serie').value,data.demo),url=proofUrl($('ref-enlace').value);if(!record||!url){$('ref-estado').textContent='Usa la serie de ejemplo y un enlace HTTPS sin credenciales.';return;}externalRefs.set(record.serial,url);$('ref-estado').textContent='Asociado solo en esta sesión. El comprobante no se ha verificado.';$('serie').value=record.serial;serialUI.show();});$('ref-serie').value=data.demo.serial; wireVault();const openHistory=setupHistory(data,{byId:$});setupRoster(data,{byId:$,openImportedDraft,openHistory,onReview:async (person,event,mode)=>{const r=await updateRegistry(person,event,mode);showRegistry(data,serialUI);return r;}});}
if(typeof document!=='undefined')start().catch(()=>{$('app-error').textContent='No se pudo abrir la base de muestra. Recarga e inténtalo de nuevo.';});


function openProfileDocument(p,type){
 requestDraftChange(()=>{
  const record=p.records.find(r=>r.event===p.primaryEvent)||p.records[0];const event=data.events.find(e=>e.id===record.event);
  $('evento-carta').value=event.id;$('tipo-carta').value=type;recEditor.toggle(type==='recomendacion');showEditor();
  if(type==='diploma'){
   const serial=registryCache.find(x=>x.subjectId===editorialSubject(p.id)&&x.eventId===event.id&&x.status==='confirmed')?.serial||null;
   showGenerated(types[type],buildDiploma(p,event,record,event.date||'[fecha confirmada]'),null,serial);
  }else{recEditor.select(p);generate({alreadyConfirmed:true});}
 });
}
function profileKit(p){
 const kit=element('div');kit.className='grid-kit';
 function piece(title,desc){const x=element('article');x.className='kit-piece';x.append(element('h4',title),element('p',desc));kit.append(x);return x;}
 const medal=piece('Medalla','Reconocimiento visual de participación. El PNG no acredita un rol por sí solo.');
 if(p.records.some(r=>r.event==='yungay')){
  const img=element('img');img.src='./medalla-yungay.png';img.alt='Medalla AI Day Barrio Yungay 2026';img.width=120;img.height=120;img.loading='lazy';
  const a=link('Descargar PNG de muestra','./medalla-yungay.png');a.download='Medalla-AI-Day-Barrio-Yungay-2026.png';
  medal.append(img,a);
 }else medal.append(element('p',p.id==='alma-demo'?'Medalla de formación: muestra sin arte definido.':'Pendiente de asignar a un evento.'));
 const diploma=piece('Diploma de participación','Evento, fecha, rol y respaldo. No equivale a una recomendación.');
 diploma.append(button('Editar diploma',()=>openProfileDocument(p,'diploma')));
 const letter=piece('Carta de recomendación','Cuenta cómo trabajó la persona y por qué la recomiendas para una oportunidad.');
 letter.append(button('Editar carta',()=>openProfileDocument(p,'recomendacion')));
 return kit;
}


function wireVault(){
 const note=s=>$('aviso').textContent=s;
 let revision=0;
 for(const key of Object.keys(marks))$(key).addEventListener('change',()=>revision++);
 $('limpiar').addEventListener('click',()=>revision++);
 loadMarks().then(record=>{if(!record||revision)return;for(const key of Object.keys(marks)){if(record[key] instanceof Blob&&['image/png','image/jpeg'].includes(record[key].type)&&record[key].size<=settings.maxImageBytes){marks[key]=record[key];setImage(key,URL.createObjectURL(record[key]));}}if(Object.values(marks).some(Boolean))note('Imágenes recuperadas de este navegador.');}).catch(()=>{});
 $('guardar-sellos').addEventListener('click',async()=>{revision++;if(!Object.values(marks).some(Boolean)){note('Añade una firma o un timbre primero.');return;}try{await saveMarks({...marks});note('Imágenes guardadas solo en este navegador.');}catch{note('No se pudieron guardar. Todavía puedes imprimir el borrador.');}});
 $('borrar-sellos').addEventListener('click',async()=>{revision++;try{await eraseMarks();for(const key of Object.keys(marks)){epochs[key]++;marks[key]=null;$(key).value='';setImage(key,null);}note('Imágenes guardadas eliminadas de este navegador.');}catch{note('No se pudo confirmar el borrado local.');}});
}
function openImportedDraft(person,event,type,explicitSerial=null){
 if(!person.approved)return;
 requestDraftChange(()=>{
  $('evento-carta').value=event.id;$('tipo-carta').value=type;recEditor.toggle(false);showEditor();
  const serial=explicitSerial||registryCache.find(r=>r.subjectId===importedSubject(person)&&r.eventId===event.id&&r.status==='confirmed')?.serial||null;
  const withSupport=person.roleVerified&&person.role.trim()&&person.evidence.trim();const role=withSupport?person.role.trim():'asistente';
  showGenerated(types[type],buildDiploma({name:person.name},event,{role,status:'Check-in revisado en la lista local'+(withSupport?' y rol respaldado':'')},event.date||person.at.slice(0,10)),null,serial);
 });
}
let registryCache=[];
function rosterInput(person,event,mode='confirm'){return {subjectId:importedSubject(person),eventId:event.id,eventName:event.title,date:event.date,name:person.name,role:person.roleVerified&&person.evidence?person.role:'Asistente',mode,source:'Revisión de asistencia importada'};}
async function updateRegistry(person,event,mode){const r=await writeRegistry(rows=>transition(rows,rosterInput(person,event,mode)));registryCache=r.records;return r.record;}
async function loadRegistry(data){
 let old=[];try{old=await loadAllRosters();}catch{}
 const seeds=[];
 for(const p of data.persons)for(const r of p.records)if(r.attendance?.status==='confirmed'){
  const e=data.events.find(x=>x.id===r.event);if(e)seeds.push({subjectId:editorialSubject(p.id),eventId:e.id,eventName:e.title,date:e.date,name:p.name,role:'Asistente',mode:'seed',source:r.attendance.reviewer?'Asistencia validada por '+r.attendance.reviewer:'Asistencia revisada'});
 }
 for(const roster of old){const event=data.events.find(e=>e.id===roster.eventId);if(event)for(const p of roster.candidates)if(p.approved)seeds.push(rosterInput(p,event,'seed'));}
 if(seeds.length){const r=await writeRegistry(rows=>({records:seeds.reduce((acc,next)=>transition(acc,next).records,rows)}));registryCache=r.records;}else registryCache=await readRegistry();
}
let visibleLimit=15,activeSerialUI;
function setupAdminViews(data){
 const select=$('filtro-reg-evento');
 for(const e of data.events.filter(e=>e.status==='Antecedente'||e.status==='Muestra'||registryCache.some(r=>r.eventId===e.id))){const o=element('option',e.title);o.value=e.id;select.append(o);}
 function refresh(){visibleLimit=15;showRegistry(data,activeSerialUI);}
 select.addEventListener('change',refresh);$('filtro-reg-persona').addEventListener('input',refresh);
 const sections=['validados','eventos','personas','importar','historial','editor'];
 function route(){
  const hash=window.location.hash.slice(1).split('?')[0];
  if(hash==='validar'){const q=new URLSearchParams(window.location.search).get('serie');const url=new URL('./revisar.html',window.location.href);if(q)url.hash='serie='+encodeURIComponent(q);window.location.replace(url.href);return;}
  const id=sections.includes(hash)?hash:hash.startsWith('evt-')?'eventos':hash.startsWith('perfil-')?'personas':'validados';
  for(const s of sections)$(s).hidden=s!==id;
  for(const l of document.querySelectorAll('nav a[href^="#"]')){if(l.getAttribute('href')==='#'+id)l.setAttribute('aria-current','page');else l.removeAttribute('aria-current');}
  const target=$(hash);if(target&&hash)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 }
 window.addEventListener('hashchange',route);route();
 // The editor is also opened from buttons; keep the route consistent with the visible task.
 document.addEventListener('focusin',e=>{if(e.target.id==='texto'&&$('editor').hidden)window.location.hash='editor';});
}
function showRegistry(data,serialUI){
 activeSerialUI=serialUI||activeSerialUI;
 const root=$('validados-lista');root.replaceChildren();const event=$('filtro-reg-evento').value;
 const normalize=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
 const q=normalize($('filtro-reg-persona').value);
 const selected=registryCache.filter(r=>(!event||r.eventId===event)&&(!q||normalize(r.name+' '+r.serial).includes(q))).sort((a,b)=>(b.updatedAt||'').localeCompare(a.updatedAt||''));
 const count=selected.filter(r=>r.status==='confirmed').length;
 $('validados-conteo').textContent=count+' '+(count===1?'asistencia validada':'asistencias validadas')+(selected.length>count?' · '+(selected.length-count)+' retiradas':'');
 if(!selected.length){root.append(element('p',event||q?'No hay coincidencias con esos filtros.':'Todavía no hay validaciones en este navegador.'));return;}
 const rows=element('ul');rows.className='registry-list';
 for(const r of selected.slice(0,visibleLimit)){
  const li=element('li'),x=element('article'),summary=element('div');x.className='card';const e=data.events.find(e=>e.id===r.eventId);
  const badge=element('p',r.status==='confirmed'?'Validado por Alpha Docere · Nivel 2.0':'Validación retirada por Alpha Docere');badge.className='m-badge'+(r.status==='confirmed'?'':' retired');
  const code=element('p',r.serial);code.className='reg-code';
  let date='';if(r.updatedAt&&!Number.isNaN(new Date(r.updatedAt).getTime()))date=' · Revisado: '+new Intl.DateTimeFormat('es-CL',{dateStyle:'medium',timeZone:'America/Santiago'}).format(new Date(r.updatedAt));
  summary.append(element('h3',r.name),element('p',r.eventName+date),badge,code);
  const bar=element('div');bar.className='row';bar.append(link('Consultar serie','./revisar.html#serie='+encodeURIComponent(r.serial)));
  if(r.status==='confirmed'&&e)bar.append(button('Preparar diploma',()=>{window.location.hash='editor';$('editor').hidden=false;openImportedDraft({name:r.name,approved:true,role:r.role,roleVerified:r.role!=='Asistente',evidence:r.source,at:''},e,'diploma',r.serial);}));
  x.append(summary,bar);li.append(x);rows.append(li);
 }
 root.append(rows);
 if(selected.length>visibleLimit)root.append(button('Mostrar más validaciones',()=>{visibleLimit+=15;showRegistry(data,activeSerialUI);}));
}

