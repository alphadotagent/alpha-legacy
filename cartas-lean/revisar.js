import {firebaseEnabled} from './firebase-registry.js';
import {setupSerial} from './series.js';
import {readRegistry} from './stationery.js';
const byId=id=>document.getElementById(id);
const createLink=(text,url)=>{const a=document.createElement('a');a.textContent=text;a.href=url;a.rel='noopener noreferrer';return a;};
const example={demo:{serial:'DEMO-AL-0001',status:'Ejemplo sin validez',issuer:'Alpha Docere',kind:'Constancia ficticia'}};
const form=byId('validar-form');form.addEventListener('submit',e=>e.preventDefault());
let records=[];
try{records=await readRegistry();}catch{byId('rev-error').textContent='No se pudo acceder al registro de este navegador. Aún puedes usar el ejemplo.';}
if(firebaseEnabled)document.querySelector('footer').textContent='Las series AL se consultan en Firebase. Las series LOCAL solo pueden comprobarse en este navegador.';
setupSerial(example,{byId,createLink,externalRefs:new Map(),lookupLocal:s=>records.find(r=>r.serial===s)});

