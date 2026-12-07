import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
const worker=(await import('../worker/index.js')).default;
const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');
for(const f of readdirSync(new URL('../drizzle/',import.meta.url)).filter(f=>f.endsWith('.sql')).sort())sql.exec(readFileSync(new URL('../drizzle/'+f,import.meta.url),'utf8'));
const alice='1'.repeat(48),bob='2'.repeat(48),visitor='3'.repeat(48);
for(const [key,name]of [[alice,'Alice'],[bob,'Bob'],[visitor,'Third']]){sql.prepare('INSERT INTO island_passports VALUES(?,?,?,?,?)').run(key,name,'rabbit','picnic',1);sql.prepare('INSERT INTO island_credentials(visitor_key) VALUES(?)').run(key);}
const DB={prepare(query){const p=sql.prepare(query);function bind(...args){return{first:async()=>p.get(...args),all:async()=>({results:p.all(...args)}),run:async()=>({meta:p.run(...args)}),executeBatch:()=>p.columns().length?{results:p.all(...args)}:{meta:p.run(...args)},bind}}return bind();},async batch(rows){sql.exec('BEGIN');try{const results=rows.map(s=>s.executeBatch());sql.exec('COMMIT');return results;}catch(e){sql.exec('ROLLBACK');throw e;}}};

import {createServer} from 'node:http';
createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://'+req.headers.host);
 if(url.pathname==='/__qa/start'){res.writeHead(303,{'Set-Cookie':'atlas_islander='+alice+'; Path=/; HttpOnly; SameSite=Lax',Location:'/world/living-street'});res.end();return;}
 const chunks=[];for await(const part of req)chunks.push(part);const init={method:req.method,headers:req.headers};if(req.method!=='GET'&&req.method!=='HEAD')init.body=Buffer.concat(chunks);
 const response=await worker.fetch(new Request(url,init),{DB});res.writeHead(response.status,Object.fromEntries(response.headers));
 let data=await response.text();if((response.headers.get('Content-Type')||'').includes('text/html'))data=data.replace('</main>','<p><a href="/world/living-street">Living Street · Prototype</a></p></main>');if(url.searchParams.has('__qa_narrow')&&(response.headers.get('Content-Type')||'').includes('text/html'))data=data.replace('</main>','</main><style>main{max-width:390px!important}</style>');res.end(data);
}catch(e){res.writeHead(500);res.end(String(e));}}).listen(Number(process.argv[process.argv.indexOf('--port')+1]||process.env.PORT||4173),'0.0.0.0',()=>console.log('Isolated cafe fixture ready'));
