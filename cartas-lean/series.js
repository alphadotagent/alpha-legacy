import {firebaseEnabled,lookupShared,serialPattern} from './firebase-registry.js';
export function normalizeSerial(value){
 return String(value??'').trim().toUpperCase().replace(/[\u2010-\u2015\u2212]/g,'-').replace(/\s*-\s*/g,'-');
}
export function serialResult(value,sample){
 const serial=normalizeSerial(value);
 if(!serial)return {kind:'input',serial,title:'Ingresa el número de serie',body:'Está indicado junto a «Serie» en un documento emitido. Para ensayar, usa la serie de prueba.'};
 if(serial.length>64||!/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(serial))return {kind:'input',serial,title:'Revisa el formato',body:'Usa letras, números y guiones. No pegues el enlace completo.'};
 if(serial===normalizeSerial(sample.serial))return {kind:'demo',serial,title:'Serie de prueba encontrada',body:'Este registro es ficticio y no tiene validez oficial.'};
 if(serial.startsWith('DEMO-'))return {kind:'missing',serial,title:'Serie de prueba no encontrada',body:'No coincide con el ejemplo disponible. Puedes cargar la serie de prueba con un clic.'};
 return {kind:'offline',serial,title:'Consulta oficial no disponible',body:'El registro oficial aún no está conectado. No se pudo verificar esta serie; eso no significa que sea inválida.'};
}
export function setupSerial(data,{byId,createLink,externalRefs,lookupLocal}){
 const $=byId,form=$('validar-form'),input=$('serie'),output=$('resultado');
 let request=0;
 async function show({focus=false}={}){
  const version=++request;
  const serial=normalizeSerial(input.value),local=serial.startsWith("LOCAL-")&&lookupLocal?.(serial);
  let result=local?{kind:"local",serial,title:local.status==="confirmed"?"Validado por Alpha Docere · Nivel 2.0":"Validación retirada por Alpha Docere",body:local.name+" · "+local.eventName+" · Asistencia. Disponible para consulta en este navegador."}:serial.startsWith("LOCAL-")?{kind:"missing",serial,title:"Serie local no encontrada aquí",body:"La serie podría estar guardada en otro navegador. No significa que sea inválida."}:serialResult(input.value,data.demo);if(firebaseEnabled&&serialPattern.test(serial)){
   output.hidden=false;output.dataset.state='query';output.textContent='Consultando Firebase…';
   const shared=await lookupShared(serial);if(version!==request)return;
   if(shared.kind==='found'){const d=shared.data;result={kind:'shared',serial,title:d.status==='confirmed'?'Validado por Alpha Docere · Nivel 2.0':'Validación retirada por Alpha Docere',body:'Diploma de participación · Registro compartido. Esta consulta no revela datos personales.'};}
   else if(shared.kind==='missing') result={kind:'missing',serial,title:'Serie no encontrada',body:'Firebase no encontró esa serie exacta. Revisa el código del documento.'};
   else result={kind:'offline',serial,title:'No pudimos comprobar la serie ahora',body:'No se pudo consultar el registro compartido. Esto no significa que el documento sea inválido.'};
  }
  if(result.kind!=='input')input.value=result.serial;
  output.hidden=false;output.dataset.state=result.kind;output.replaceChildren();
  const node=(t,s)=>{const x=document.createElement(t);x.textContent=s;return x;};
  output.append(node('h3',result.title));
  if(result.serial)output.append(node('p','Serie consultada: '+result.serial));
  output.append(node('p',result.body));
  if(result.kind==='demo'){
   const ref=externalRefs.get(result.serial);
   output.append(node('p',data.demo.kind+' · '+data.demo.issuer));
   if(ref)output.append(createLink('Comprobante externo de prueba, no verificado',ref));
  }
  input.setAttribute('aria-invalid',result.kind==='input'?'true':'false');
  if(focus){if(result.kind==='input')input.focus();else{output.focus({preventScroll:true});output.scrollIntoView({block:'nearest'});}}
 }
 form.addEventListener('submit',e=>{e.preventDefault();show({focus:true});});
 $('serie-demo').addEventListener('click',()=>{input.value=data.demo.serial;show({focus:true});});
 input.addEventListener('input',()=>{request++;output.hidden=true;input.setAttribute('aria-invalid','false');});
 const fromHash=new URLSearchParams(window.location.hash.slice(1)).get('serie');
 const incoming=fromHash??new URLSearchParams(window.location.search).get('serie');if(incoming!==null){input.value=incoming.slice(0,65);show();}
 return {show};
}

