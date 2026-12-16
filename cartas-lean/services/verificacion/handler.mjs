export const SERIAL=/^AL-[A-F0-9]{32}$/;
export function makeFirestoreReader(projectId,{fetchImpl=fetch}={}){
 if(!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId||''))return null;
 return async serial=>{
  if(!SERIAL.test(serial))throw new Error('bad serial');
  const uri='https://firestore.googleapis.com/v1/projects/'+projectId+'/databases/(default)/documents/publicValidation/'+serial;
  const r=await fetchImpl(uri,{method:'GET',headers:{accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(3500)});
  if(r.status===404)return null;
  if(!r.ok)throw new Error('upstream unavailable');
  const {fields:f} = await r.json();
  return {serial:f?.serial?.stringValue,type:f?.type?.stringValue,issuer:f?.issuer?.stringValue,level:f?.level?.stringValue,status:f?.status?.stringValue,issuedAt:f?.issuedAt?.timestampValue};
 };
}
const FIXTURE_ID='AL-00000000000000000000000000000001';
export function makeFirestoreDemoReader(projectId,{fetchImpl=fetch}={}){
 if(projectId!=='alpha-legacy-pruebas')return null;
 return async()=>{
  const url='https://firestore.googleapis.com/v1/projects/'+projectId+'/databases/(default)/documents/publicValidation/'+FIXTURE_ID;
  const r=await fetchImpl(url,{method:'GET',headers:{accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new Error('upstream unavailable');
  const {fields:f}=await r.json();
  const keys=['tipo','estado','validador','nivel','fechaEmision'];
  if(!f||Object.keys(f).length!==keys.length||!keys.every(k=>typeof f[k]?.stringValue==='string')||f.tipo.stringValue!=='diploma'||f.validador.stringValue!=='Alpha Docere - DEMO SIN VALIDEZ'||f.nivel.stringValue!=='2.0'||f.fechaEmision.stringValue!=='2026-12-16'||!['vigente','retirada'].includes(f.estado.stringValue))throw new Error('unexpected demo');
  return f.estado.stringValue;
 };
}
export function verifyHandler({readRecord,readDemoRecord,demo=false}={}){
 const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
 const send=(code,body,more={})=>new Response(JSON.stringify(body),{status:code,headers:{...headers,...more}});
 return async request=>{
  const path=new URL(request.url).pathname;
  const m=/^\/v1\/(demo\/)?verificaciones\/([^/]{1,80})$/.exec(path);
  if(!m)return send(404,{error:'ruta_no_encontrada'});
  if(request.method!=='GET')return send(405,{error:'metodo_no_permitido'},{allow:'GET'});
  const code=m[2].toUpperCase();
  if(m[1]){
   if(!demo||code!=='DEMO-AL-0001')return send(404,{error:'serie_de_prueba_no_encontrada'});
   const sample={serie:code,estado:'demostracion',tipo:'diploma-asistencia',validador:'Alpha Docere',validezOficial:false};
   if(!readDemoRecord)return send(200,{...sample,origen:'local'});
   try{
    const estadoPrueba=await readDemoRecord();
    if(!['vigente','retirada'].includes(estadoPrueba))throw new Error('invalid state');
    return send(200,{...sample,estadoPrueba,origen:'firebase-pruebas'});
   }catch{return send(503,{error:'demo_firebase_no_disponible',validezOficial:false});}
  }
  if(!SERIAL.test(code))return send(400,{error:'formato_de_serie'});
  if(code===FIXTURE_ID)return send(404,{error:'serie_no_encontrada'});
  if(!readRecord)return send(503,{error:'registro_no_disponible'});
  try{
   const d=await readRecord(code);
   if(!d)return send(404,{error:'serie_no_encontrada'});
   if(d.serial!==code||d.type!=='diploma-asistencia'||d.issuer!=='Alpha Docere'||d.level!=='2.0'||!['confirmed','withdrawn'].includes(d.status)||typeof d.issuedAt!=='string'||!Number.isFinite(Date.parse(d.issuedAt)))throw new Error('unexpected record');
   return send(200,{serie:code,tipo:d.type,estado:d.status==='confirmed'?'vigente':'retirada',validador:d.issuer,nivel:d.level,fechaEmision:d.issuedAt});
  }catch{return send(503,{error:'registro_no_disponible'});}
 };
}
