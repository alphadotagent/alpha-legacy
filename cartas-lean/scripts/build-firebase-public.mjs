import {mkdir,readFile,writeFile} from 'node:fs/promises';
const files=['index.html','revisar.html','firebase.html','app.js','config.js','stationery.js','accreditation.js','roster.js','history.js','recommendation.js','registry.js','series.js','revisar.js','firebase-registry.js','firebase-config.js','firebase-ui.js','v1.css','acreditacion-muestra.csv','plantilla-entrega.csv'];
const out=new URL('../firebase-public/',import.meta.url);
await mkdir(out,{recursive:true});
for(const name of files){
 let data=await readFile(new URL('../'+name,import.meta.url),'utf8');
 if(name==='config.js')data=data.replace(/signer\s*:\s*(['"]).*?\1/,"signer:'[Firma autorizada]'");
 if(/private-source-not-allowed|private-preview-example/i.test(data))throw new Error('Revisar: '+name+' incluye una referencia privada.');
 await writeFile(new URL(name,out),data);
}
const data={events:[{id:'demo-evento',title:'Encuentro de proyectos ficticio',status:'Antecedente',date:'11 dic 2026 · ejemplo',hook:'De medición a prototipo',story:'Ejemplo ficticio de formación en equipo.',body:'Ejemplo de un equipo que documentó su prototipo.'}],persons:[{id:'demo-perfil',name:'Persona de muestra',role:'Participante ficticia',story:'Perfil de ejemplo, sin validez.',records:[{event:'demo-evento',role:'Asistente',status:'Caso ficticio'}],recommendation:{contribution:'La persona ficticia documentó su parte del prototipo.'}}],demo:{serial:'DEMO-AL-0001',status:'Ejemplo sin validez',issuer:'Alpha Docere',kind:'Constancia ficticia'}};
await writeFile(new URL('data.json',out),JSON.stringify(data,null,2)+'\n');
console.log('Paquete de Hosting con datos ficticios. Revisa firebase-config.js antes de desplegar.');

