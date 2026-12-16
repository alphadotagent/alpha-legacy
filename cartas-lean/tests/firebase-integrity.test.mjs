import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import * as fire from 'firebase/firestore';
import {classifyCsv} from '../accreditation.js';
import {normalizedEmail} from '../stationery.js';
import {historyRows} from '../history.js';
import {recommendationDraft} from '../recommendation.js';
import {issueWithClient,withdrawWithClient,lookupShared,queueId,publicProjection} from '../firebase-registry.js';

let env,a,b,review,guest;
const ref=(ctx,...parts)=>fire.doc(ctx,...parts),server=(ctx,...parts)=>fire.getDocFromServer(ref(ctx,...parts));
const assignees={legacyReviewer:true,legacyEvent:'event-a'},event={id:'event-a',title:'Evento ficticio A'},eventB={id:'event-b',title:'Evento ficticio B'};
const queue=(event,name)=>({eventId:event.id,eventName:event.title,name,role:'Asistente',evidence:'',status:'pending',reviewedBy:'',serial:'',updatedAt:fire.serverTimestamp()});
const approve=(ctx,id,uid)=>fire.updateDoc(ref(ctx,'reviewQueue',id),{role:'Asistente',evidence:'Check-in ficticio de QA',status:'reviewed',reviewedBy:uid,updatedAt:fire.serverTimestamp()});
async function draft(e,n){const id=await queueId(e.id,n);await fire.setDoc(ref(a,'reviewQueue',id),queue(e,n));return id;}
async function ready(e,n){const id=await draft(e,n);await approve(a,id,'admin-a');return id;}
const run=(db,id)=>issueWithClient({db,fire},id);
const retire=(db,serial)=>withdrawWithClient({db,fire},serial);
before(async()=>{
 env=await initializeTestEnvironment({projectId:'demo-alpha-legacy',firestore:{rules:fs.readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
 await env.clearFirestore();a=env.authenticatedContext('admin-a',{legacyAdmin:true}).firestore();
 b=env.authenticatedContext('admin-b',{legacyAdmin:true}).firestore();
 review=env.authenticatedContext('review-a',assignees).firestore();
 guest=env.unauthenticatedContext().firestore();
});
after(async()=>{if(env)await env.cleanup();});
test('01 recepción: importar clasifica sin emitir',()=>{
 const r=classifyCsv('\uFEFF'+fs.readFileSync(new URL('../acreditacion-muestra.csv',import.meta.url),'utf8'),'2026-12-11');
 assert.deepEqual(r.stats,{rows:6,ready:2,duplicates:1,canceled:1,absent:1,review:1});assert.ok(r.candidates.every(x=>!x.approved&&!x.serial));assert.ok(!JSON.stringify(r).includes('@'));
});
test('02 identidad: coincidencia es pista, no fusión ni aprobación',()=>{
 assert.equal(normalizedEmail(' PERSONA@Example.test '),'persona@example.test');
 const h=historyRows([{eventId:'a',candidates:[{name:'Una',identityRef:'F',approved:true}]},{eventId:'b',candidates:[{name:'Otra',identityRef:'F',approved:false}]}],'F');
 assert.equal(h.length,2);assert.equal(new Set(h.map(x=>x.name)).size,2);assert.equal(h.filter(x=>x.approved).length,1);assert.notEqual(normalizedEmail('persona+alfa@example.test'),normalizedEmail('persona@example.test'));
});
test('03 editor: campos requeridos, destinatario y aporte no emiten serie',()=>{
 assert.deepEqual(recommendationDraft({}).missing,['nombre','destino','aporte']);
 const d=recommendationDraft({name:'Persona ficticia',purpose:'un puesto de trabajo',contribution:'Dejó una guía.'});
 assert.ok(d.ok);assert.match(d.text,/puesto de trabajo/);assert.doesNotMatch(d.text,/AL-[A-F0-9]{32}/);
});
test('04 revisor: solo su evento, no emite ni se da permisos',async()=>{
 const inA=await draft(event,'Revisión A'),inB=await draft(eventB,'Revisión B');
 await assertSucceeds(server(review,'reviewQueue',inA));await assertFails(server(review,'reviewQueue',inB));
 await assertSucceeds(fire.getDocsFromServer(fire.query(fire.collection(review,'reviewQueue'),fire.where('eventId','==','event-a'))));
 await assertFails(approve(review,inB,'review-a'));await assertSucceeds(approve(review,inA,'review-a'));await assertFails(run(review,inA));
});
test('05 emisión: concurrencia devuelve una serie, otro evento tiene otra',async()=>{
 const id=await ready(event,'Candidato concurrencia');const [x,y]=await Promise.all([run(a,id),run(b,id)]);assert.equal(x.serial,y.serial);
 const other=await run(a,await ready(eventB,'Candidato concurrencia'));assert.notEqual(other.serial,x.serial);
 assert.equal((await server(a,'reviewQueue',id)).data().status,'issued');
});
test('06 destinatario: lectura exacta sin nombre, correo ni padrón',async()=>{
 const e=await run(a,await ready(event,'Nombre privado 06'));
 const publicRecord=(await assertSucceeds(server(guest,'publicValidation',e.serial))).data();
 assert.deepEqual(Object.keys(publicRecord).sort(),['issuedAt','issuer','level','revision','serial','status','type','updatedAt']);
 assert.equal(publicRecord.issuer,'Alpha Docere');assert.equal(publicRecord.level,'2.0');assert.equal(publicRecord.status,'confirmed');
 await assertFails(fire.getDocsFromServer(fire.collection(guest,'publicValidation')));
});
test('07 reglas: sin escritura unilateral, campos de más ni acceso privado',async()=>{
 const s='AL-'+'A'.repeat(32),now=fire.serverTimestamp();
 const p=publicProjection({serial:s,status:'confirmed',revision:1,issuedAt:now,updatedAt:now});
 await assertFails(fire.setDoc(ref(a,'publicValidation',s),p));await assertFails(fire.setDoc(ref(guest,'publicValidation',s),p));
 const id=await ready(event,'Chequeo privacidad 07');await assertFails(server(guest,'reviewQueue',id));
 const batch=fire.writeBatch(a);batch.set(ref(a,'registry',s),{queueId:id,name:'Chequeo privacidad 07',eventId:event.id,eventName:event.title,role:'Asistente',projection:{...p,email:'privado@example.test'}});batch.set(ref(a,'publicValidation',s),{...p,email:'privado@example.test'});batch.update(ref(a,'reviewQueue',id),{serial:s,status:'issued',updatedAt:now});await assertFails(batch.commit());
 assert.equal((await server(a,'reviewQueue',id)).data().status,'reviewed');assert.equal((await server(a,'publicValidation',s)).exists(),false);
});
test('08 operación: sin Firebase configurado no afirma que la serie sea inválida',async()=>{
 assert.deepEqual(await lookupShared('AL-'+'B'.repeat(32)),{kind:'offline'});
});
test('09 auditoría: retirada atómica exacta, serie queda como historial',async()=>{
 const issued=await run(a,await ready(event,'Retiro 09'));await retire(a,issued.serial);await retire(a,issued.serial);
 const p=(await server(guest,'publicValidation',issued.serial)).data();assert.equal(p.status,'withdrawn');assert.equal(p.revision,2);assert.equal(p.serial,issued.serial);await assertFails(retire(review,issued.serial));
});
test('10 entrega: dos clientes separados ven la misma serie confirmada',async()=>{
 const issued=await run(a,await ready(event,'Entrega 10'));const other=env.unauthenticatedContext().firestore();
 const [projected,priv]=await Promise.all([server(other,'publicValidation',issued.serial),server(b,'registry',issued.serial)]);
 assert.equal(projected.data().serial,priv.data().projection.serial);assert.equal(projected.data().status,'confirmed');assert.equal(priv.data().name,'Entrega 10');
});

