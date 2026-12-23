'use strict';
// Local preview. The same files answer under / and under /garantikiram/, as they will on
// the client's domain and on GitHub Pages. Usage: node tools/serve.cjs [port]
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const base=path.join(__dirname,'..','dist');
const port=Number(process.argv[2])||4173;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.xml':'application/xml; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};

http.createServer((request,response)=>{
  const url=new URL(request.url,'http://localhost');
  let file;
  try{file=path.join(base,decodeURIComponent(url.pathname).replace(/^\/garantikiram(?=\/|$)/,''))}catch{file=''}
  const send=(status,headers,body)=>{response.writeHead(status,headers);response.end(body)};
  if(file!==base && !file.startsWith(base+path.sep))return send(404,{'content-type':'text/plain'},'404');
  const stat=fs.statSync(file,{throwIfNoEntry:false});
  if(stat?.isDirectory()){
    if(!url.pathname.endsWith('/'))return send(301,{location:url.pathname+'/'+url.search});
    file=path.join(file,'index.html');
  }
  if(!fs.existsSync(file))return send(404,{'content-type':'text/plain'},'404');
  send(200,{'content-type':types[path.extname(file)]||'application/octet-stream','cache-control':'no-store'},fs.readFileSync(file));
}).listen(port,'127.0.0.1',()=>{
  console.log('http://localhost:'+port+'/');
  console.log('http://localhost:'+port+'/garantikiram/');
});
