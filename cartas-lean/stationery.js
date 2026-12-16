const STORE='images';
function openVault() {
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open('alpha-docere-stationery',1);
  r.onupgradeneeded=()=>r.result.createObjectStore(STORE);
  r.onsuccess=()=>resolve(r.result);
  r.onerror=()=>reject(r.error);
  r.onblocked=()=>reject(new Error('Banco local ocupado'));
 });
}
async function transact(mode, fn){
 const db=await openVault();
 try{
  return await new Promise((resolve,reject)=>{
   const t=db.transaction(STORE,mode);const store=t.objectStore(STORE);
   const result=fn(store);
   t.oncomplete=()=>resolve(result?.result);
   t.onerror=()=>reject(t.error);
   t.onabort=()=>reject(t.error||new Error('No se guardó'));
  });
 }finally{db.close();}
}
export const loadMarks=()=>transact('readonly',s=>s.get('current'));
export const saveMarks=marks=>transact('readwrite',s=>s.put(marks,'current'));
export const eraseMarks=()=>transact('readwrite',s=>s.delete('current'));
export function buildDiploma(person,event,record,shownDate){
 const formacion=person.training&&person.training.status==='Completada'
  ? '\n\nFormación: completó el período de trabajo en equipo de '+person.training.name+' ('+person.training.period+').'
  : '';
 return 'Se deja constancia de la participación de\n\n'+person.name+'\n\nen '+event.title+' ('+shownDate+'), con el rol de '+record.role+'.'+formacion+'\n\nRespaldo: '+record.status+'.';
}

export const loadRoster=event=>transact('readonly',s=>s.get('roster:'+event));
export const saveRoster=(event,record)=>transact('readwrite',s=>s.put(record,'roster:'+event));
export const eraseRoster=event=>transact('readwrite',s=>s.delete('roster:'+event));

let keyPromise;
export function normalizedEmail(value){
 const val=value.normalize('NFC').trim().toLowerCase();
 return val.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)?val:null;
}
async function identityKey(){
 const db=await openVault();
 try{
  const candidate=await crypto.subtle.generateKey({name:'HMAC',hash:'SHA-256'},false,['sign']);
  return await new Promise((resolve,reject)=>{
   const t=db.transaction(STORE,'readwrite'),s=t.objectStore(STORE),r=s.get('identity-hmac-key');let key;
   r.onsuccess=()=>{key=r.result||candidate;if(!r.result)s.add(key,'identity-hmac-key');};
   t.oncomplete=()=>resolve(key);
   t.onerror=()=>reject(t.error);
   t.onabort=()=>reject(t.error||new Error('No se pudo recuperar la clave local.'));
  });
 }finally{db.close();}
}
export async function emailFingerprint(value){
 const email=normalizedEmail(value);if(!email)return null;
 if(!keyPromise)keyPromise=identityKey().catch(e=>{keyPromise=null;throw e;});
 const bytes=await crypto.subtle.sign('HMAC',await keyPromise,new TextEncoder().encode(email));
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
export const loadAllRosters=async()=> (await transact('readonly',s=>s.getAll())).filter(v=>v?.eventId&&Array.isArray(v.candidates));
export const loadProfileNote=ref=>transact('readonly',s=>s.get('profile:'+ref));
export const saveProfileNote=(ref,notes)=>transact('readwrite',s=>s.put(notes,'profile:'+ref));
export const eraseProfileNote=ref=>transact('readwrite',s=>s.delete('profile:'+ref));


export const readRegistry=async()=>await transact('readonly',s=>s.get('registry:attendance'))||[];
export async function writeRegistry(update){
 const db=await openVault();
 try{return await new Promise((resolve,reject)=>{
  const t=db.transaction(STORE,'readwrite'),s=t.objectStore(STORE),r=s.get('registry:attendance');let result,cause;
  r.onsuccess=()=>{try{result=update(r.result||[]);s.put(result.records,'registry:attendance');}catch(err){cause=err;t.abort();}};
  t.oncomplete=()=>resolve(result);
  t.onerror=()=>reject(cause||t.error);
  t.onabort=()=>reject(cause||t.error||new Error('No se pudo guardar el registro local.'));
 });}finally{db.close();}
}

