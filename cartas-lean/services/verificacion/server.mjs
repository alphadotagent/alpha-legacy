import http from 'node:http';
import {makeFirestoreReader,makeFirestoreDemoReader,verifyHandler} from './handler.mjs';
const handle=verifyHandler({readRecord:makeFirestoreReader(process.env.FIREBASE_PROJECT_ID),demo:process.env.ALPHA_API_DEMO==='1',readDemoRecord:makeFirestoreDemoReader(process.env.FIREBASE_DEMO_PROJECT_ID)});
const port=Number(process.env.PORT||8787);
http.createServer(async(req,res)=>{
 try{
  if(!req.url||req.url.length>2048){res.writeHead(414);res.end();return;}
  const result=await handle(new Request(new URL(req.url,'http://localhost'),{method:req.method||'GET'}));
  res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());
 }catch{res.writeHead(500,{'cache-control':'no-store'});res.end();}
}).listen(port,'127.0.0.1',()=>console.log('Alpha Legacy API en 127.0.0.1:'+port));
