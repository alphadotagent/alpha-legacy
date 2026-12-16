import {firebaseConfig,emulator} from './firebase-config.js';
export const firebaseEnabled=!!(firebaseConfig?.apiKey && firebaseConfig?.projectId);
const configVersion='13.5.1';
let connection;
export function firebaseClient(){
 if(!firebaseEnabled)return Promise.reject(new Error('Firebase no está configurado.'));
 if(!connection)connection=(async()=>{
  const cdn='https://www.gstatic.com/firebasejs/'+configVersion+'/';
  const [core,auth,fire]=await Promise.all([import(cdn+'firebase-app.js'),import(cdn+'firebase-auth.js'),import(cdn+'firebase-firestore.js')]);
  const app=core.initializeApp(firebaseConfig),db=fire.getFirestore(app),session=auth.getAuth(app);
  if(emulator&&['localhost','127.0.0.1'].includes(window.location.hostname)){
   fire.connectFirestoreEmulator(db,emulator.host||'127.0.0.1',emulator.firestorePort||8080);
   auth.connectAuthEmulator(session,'http://'+(emulator.host||'127.0.0.1')+':'+(emulator.authPort||9099),{disableWarnings:true});
  }
  return {db,session,auth,fire};
 })().catch(err=>{connection=null;throw err;});
 return connection;
}
export const serialPattern=/^AL-[A-F0-9]{32}$/;
export const normalizeName=value=>String(value).normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
export async function queueId(eventId,name){
 return 'Q-'+hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([eventId,normalizeName(name)])))));
}
export const newSerial=()=> 'AL-'+hex(crypto.getRandomValues(new Uint8Array(16)));
export function publicProjection({serial,status,revision,issuedAt,updatedAt}){
 return {serial,type:'diploma-asistencia',issuer:'Alpha Docere',level:'2.0',status,revision,issuedAt,updatedAt};
}
export async function lookupShared(serial){
 if(!firebaseEnabled)return {kind:'offline'};
 if(!serialPattern.test(serial))return {kind:'format'};
 try{
  const {fire,db}=await firebaseClient();
  const snap=await fire.getDocFromServer(fire.doc(db,'publicValidation',serial));
  return snap.exists()?{kind:'found',data:snap.data()}:{kind:'missing'};
 }catch{return {kind:'offline'};}
}
export async function queueCandidate(event,name){
 const {fire,db}=await firebaseClient();const id=await queueId(event.id,name);
 const ref=fire.doc(db,'reviewQueue',id);
 return fire.runTransaction(db,async tx=>{
  if((await tx.get(ref)).exists())return {id,duplicate:true};
  tx.set(ref,{eventId:event.id,eventName:event.title,name,role:'Asistente',evidence:'',status:'pending',reviewedBy:'',serial:'',updatedAt:fire.serverTimestamp()});
  return {id,duplicate:false};
 });
}
export async function reviewCandidate(id,{role,evidence}){
 const {fire,db,session}=await firebaseClient();
 if(!session.currentUser)throw new Error('Inicia sesión para revisar.');
 return fire.updateDoc(fire.doc(db,'reviewQueue',id),{role,evidence,reviewedBy:session.currentUser.uid,status:'reviewed',updatedAt:fire.serverTimestamp()});
}
export async function issueCandidate(id){return issueWithClient(await firebaseClient(),id);}
export async function issueWithClient({fire,db},id){
 const qref=fire.doc(db,'reviewQueue',id);
 try{return await fire.runTransaction(db,async tx=>{
  const q=(await tx.get(qref)).data();
  if(!q)throw new Error('El candidato no existe.');
  if(q.status==='issued'){
   const prior=(await tx.get(fire.doc(db,'registry',q.serial))).data();
   if(!prior)throw new Error('Registro incompleto. No se emitió otro.');
   return {serial:q.serial,reused:true};
  }
  if(q.status!=='reviewed')throw new Error('Falta una revisión autorizada.');
  const serial=newSerial(),internal=fire.doc(db,'registry',serial),external=fire.doc(db,'publicValidation',serial);
  const now=fire.serverTimestamp(),projection=publicProjection({serial,status:'confirmed',revision:1,issuedAt:now,updatedAt:now});
  tx.set(internal,{queueId:id,name:q.name,eventId:q.eventId,eventName:q.eventName,role:q.role,projection});
  tx.set(external,projection);
  tx.update(qref,{status:'issued',serial,updatedAt:now});
  return {serial,reused:false};
 });}catch(err){
  // The rules may reject a racing second issuer before Firestore retries.
  // Only recover when a server read confirms the exact queue, private and public records.
  if(!['permission-denied','aborted','already-exists'].includes(err.code))throw err;
  try{
   const q=(await fire.getDocFromServer(qref)).data();
   if(q?.status==='issued'&&serialPattern.test(q.serial)){
    const [internal,external]=await Promise.all([fire.getDocFromServer(fire.doc(db,'registry',q.serial)),fire.getDocFromServer(fire.doc(db,'publicValidation',q.serial))]);
    const i=internal.data(),e=external.data();
    if(i?.queueId===id && i.projection.serial===q.serial && e?.serial===q.serial && i.projection.status===e.status && i.projection.revision===e.revision)return {serial:q.serial,reused:true};
   }
  }catch{}
  throw err;
 }
}
export async function withdrawSerial(serial){return withdrawWithClient(await firebaseClient(),serial);}
export async function withdrawWithClient({fire,db},serial){
 if(!serialPattern.test(serial))throw new Error('Formato incorrecto.');
 return fire.runTransaction(db,async tx=>{
  const internal=fire.doc(db,'registry',serial), external=fire.doc(db,'publicValidation',serial);
  const privateDoc=await tx.get(internal);if(!privateDoc.exists())throw new Error('No hay registro de esta serie.');
  const p=privateDoc.data().projection;if(p.status==='withdrawn')return;
  const next=publicProjection({serial,status:'withdrawn',revision:p.revision+1,issuedAt:p.issuedAt,updatedAt:fire.serverTimestamp()});
  tx.update(internal,{projection:next});tx.set(external,next);
 });
}

