import test from 'node:test';
import assert from 'node:assert/strict';
import {makeFirestoreReader,makeFirestoreDemoReader,verifyHandler} from './handler.mjs';
const serial='AL-'+'A'.repeat(32), data={serial,type:'diploma-asistencia',issuer:'Alpha Docere',level:'2.0',status:'confirmed',issuedAt:'2026-12-16T00:00:00Z',name:'Privado',email:'privado@example.test',letter:'Privada'};
const req=(path,m='GET')=>new Request('https://api.example.test'+path,{method:m});
const exact='/v1/verificaciones/'+serial;
test('lista explícita sin nombre, correo o carta y sin caché',async()=>{const r=await verifyHandler({readRecord:async()=>data})(req(exact.toLowerCase()));assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.deepEqual(Object.keys(await r.json()).sort(),['estado','fechaEmision','nivel','serie','tipo','validador']);});
test('una serie retirada sigue consultable, no vigente',async()=>{const r=await verifyHandler({readRecord:async()=>({...data,status:'withdrawn'})})(req(exact));assert.equal((await r.json()).estado,'retirada');});
test('un 404 confirmado no se confunde con indisponibilidad',async()=>{assert.equal((await verifyHandler({readRecord:async()=>null})(req(exact))).status,404);assert.equal((await verifyHandler({readRecord:async()=>{throw Error('upstream')}})(req(exact))).status,503);assert.equal((await verifyHandler()(req(exact))).status,503);});
test('sin listados, escritura ni series inválidas',async()=>{const h=verifyHandler({readRecord:async()=>{throw Error('no debe consultar')}});assert.equal((await h(req('/v1/verificaciones'))).status,404);assert.equal((await h(req(exact,'POST'))).status,405);assert.equal((await h(req('/v1/verificaciones/incorrecta'))).status,400);});
test('demo separado y desactivado por defecto',async()=>{const url='/v1/demo/verificaciones/DEMO-AL-0001';assert.equal((await verifyHandler()(req(url))).status,404);const r=await verifyHandler({demo:true})(req(url));assert.equal((await r.json()).validezOficial,false);assert.equal((await verifyHandler({demo:true})(req('/v1/verificaciones/DEMO-AL-0001'))).status,400);});
test('Firestore lee un documento exacto y distingue 403 de 404',async()=>{const calls=[];const f=makeFirestoreReader('demo-alpha-legacy',{fetchImpl:async(url,opts)=>{calls.push([url,opts]);return new Response('',{status:404});}});assert.equal(await f(serial),null);assert.match(calls[0][0],/\/publicValidation\/AL-[A-F0-9]{32}$/);assert.equal(calls[0][1].method,'GET');await assert.rejects(makeFirestoreReader('demo-alpha-legacy',{fetchImpl:async()=>new Response('',{status:403})})(serial));});
test('una proyección corrupta no se presenta como válida',async()=>{const r=await verifyHandler({readRecord:async()=>({...data,serial:'AL-'+'B'.repeat(32)})})(req(exact));assert.equal(r.status,503);});

test('Firebase de pruebas devuelve solo el estado y nunca valida oficialmente',async()=>{
 const path='/v1/demo/verificaciones/DEMO-AL-0001';
 const values={tipo:'diploma',estado:'retirada',validador:'Alpha Docere - DEMO SIN VALIDEZ',nivel:'2.0',fechaEmision:'2026-12-16'};
 const fields=Object.fromEntries(Object.entries(values).map(([k,stringValue])=>[k,{stringValue}]));
 const readDemoRecord=makeFirestoreDemoReader('alpha-legacy-pruebas',{fetchImpl:async url=>{assert.match(url,/publicValidation\/AL-0{31}1$/);return Response.json({fields});}});
 const h=verifyHandler({demo:true,readDemoRecord,readRecord:async()=>{throw Error('no debe llamar');}});
 const r=await h(req(path));assert.equal(r.status,200);assert.deepEqual(await r.json(),{serie:'DEMO-AL-0001',estado:'demostracion',tipo:'diploma-asistencia',validador:'Alpha Docere',validezOficial:false,estadoPrueba:'retirada',origen:'firebase-pruebas'});
 assert.equal((await h(req('/v1/verificaciones/AL-'+'0'.repeat(31)+'1'))).status,404);
 assert.equal(makeFirestoreDemoReader('otro-proyecto'),null);
 fields.email={stringValue:'privado@example.test'};
 assert.equal((await h(req(path))).status,503);
});
