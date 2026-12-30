import http from 'node:http';
import worker from '../worker/index.js';
const port=Number(process.env.PORT||3000);
http.createServer(async(req,res)=>{
 try {const r=await worker.fetch(new Request('http://127.0.0.1:'+port+req.url,{method:req.method}),{}, {waitUntil:p=>p.catch(()=>{})}); res.writeHead(r.status,Object.fromEntries(r.headers)); if(req.method==='HEAD'){res.end();return}res.end(Buffer.from(await r.arrayBuffer()))}
 catch(e){res.writeHead(500,{'Content-Type':'text/plain'});res.end('Preview request failed.')}
}).listen(port,'0.0.0.0',()=>console.log('CommitRewind dev server listening on '+port));
