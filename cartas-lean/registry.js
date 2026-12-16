const keyFor=(eventId,subjectId)=>JSON.stringify([eventId,subjectId,'diploma-asistencia']);
export const importedSubject=p=>'csv:'+(p.identityRef||p.name.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase());
export const editorialSubject=id=>'profile:'+id;
function randomSerial(){return 'LOCAL-'+Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();}
export function transition(list,input,{serialFactory=randomSerial,now=()=>new Date().toISOString()}={}){
 const key=keyFor(input.eventId,input.subjectId);const found=list.find(x=>x.key===key);
 if(found){
  if(input.mode==='seed')return {records:list,record:found};
  const next={...found,name:input.name||found.name,role:input.role||'Asistente',status:input.mode==='withdraw'?'withdrawn':'confirmed',updatedAt:now()};
  return {records:list.map(x=>x.key===key?next:x),record:next};
 }
 if(input.mode==='withdraw')return {records:list,record:null};
 if(list.length>=5000)throw new Error('Límite de este registro local.');
 let serial;for(let i=0;i<8;i++){serial=serialFactory();if(!list.some(x=>x.serial===serial))break;serial=null;}
 if(!serial)throw new Error('No se pudo asignar una serie única.');
 const created=now();const record={key,serial,status:'confirmed',kind:'diploma-asistencia',eventId:input.eventId,eventName:input.eventName,date:input.date||'',subjectId:input.subjectId,name:input.name,role:input.role||'Asistente',createdAt:created,updatedAt:created,source:input.source||'Revisión de asistencia'};
 return {records:[...list,record],record};
}

