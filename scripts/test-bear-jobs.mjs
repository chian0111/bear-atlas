import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createI18nAudit} from './i18n-audit.mjs';
import {jobsIssue,jobsState,jobsConfig,jobsOrders} from '../worker/bear-jobs.js';
const worker=(await import(process.env.JOBS_BUILD==='1'?'../dist/server/index.js':'../worker/index.js')).default;
const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');
for(const f of readdirSync(new URL('../drizzle/',import.meta.url)).filter(f=>f.endsWith('.sql')).sort())sql.exec(readFileSync(new URL('../drizzle/'+f,import.meta.url),'utf8'));
const alice='1'.repeat(48),bob='2'.repeat(48),visitor='3'.repeat(48);
for(const [key,name]of [[alice,'Alice'],[bob,'Bob'],[visitor,'Third']]){sql.prepare('INSERT INTO island_passports VALUES(?,?,?,?,?)').run(key,name,'rabbit','picnic',1);sql.prepare('INSERT INTO island_credentials(visitor_key) VALUES(?)').run(key);}
const original=sql.prepare('SELECT * FROM island_passports').all(),credentials=sql.prepare('SELECT * FROM island_credentials').all();
const DB={prepare(query){const p=sql.prepare(query);function bind(...args){return{first:async()=>p.get(...args),all:async()=>({results:p.all(...args)}),run:async()=>({meta:p.run(...args)}),executeBatch:()=>p.columns().length?{results:p.all(...args)}:{meta:p.run(...args)},bind}}return bind();},async batch(rows){sql.exec('BEGIN');try{const results=rows.map(s=>s.executeBatch());sql.exec('COMMIT');return results;}catch(e){sql.exec('ROLLBACK');throw e;}}};
// Production currently lacks the optional new tables; the story must use existing adventure storage.

const origin='https://collection.test',audit=createI18nAudit();
const get=async(path,key=alice)=>audit.response(await worker.fetch(new Request(origin+path,{headers:{Cookie:key?'atlas_islander='+key:''}}),{DB}),path);
const html=async(path,key=alice)=>await(await get(path,key)).text();
const post=async(fields,key=alice,foreign=false)=>audit.response(await worker.fetch(new Request(origin+'/dock/collection',{method:'POST',headers:{Cookie:key?'atlas_islander='+key:'',Origin:foreign?'https://evil.test':origin,'Sec-Fetch-Site':foreign?'cross-site':'same-origin','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fields)}),{DB}),'POST');
const tokens=text=>[...text.matchAll(/<form\b[^>]*>([\s\S]*?)<\/form>/g)].map(m=>({body:m[1],token:m[1].match(/name="token" value="([^"]+)"/)?.[1]})).filter(f=>f.token);
const card=(text,id)=>[...text.matchAll(/<article class="collection-card"[^>]*>([\s\S]*?)<\/article>/g)].map(m=>m[1]).find(s=>s.includes('collection.'+id+'"'));
const qty=(key,id)=>sql.prepare('SELECT quantity FROM island_collection_inventory WHERE visitor_key=? AND item_id=?').get(key,id)?.quantity||0;
const coins=key=>sql.prepare('SELECT coins FROM island_collection_wallets WHERE visitor_key=?').get(key)?.coins||0;
const ledger=key=>sql.prepare('SELECT * FROM island_collection_ledger WHERE visitor_key=?').all(key);

const path='/dock/career/work';
let clock=Date.UTC(2026,11,7,2);const originalNow=Date.now;Date.now=()=>clock;
const send=async(fields,key=alice,foreign=false)=>audit.response(await worker.fetch(new Request(origin+path,{method:'POST',headers:{Cookie:key?'atlas_islander='+key:'',Origin:foreign?'https://evil.test':origin,'Sec-Fetch-Site':foreign?'cross-site':'same-origin','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fields)}),{DB}),path+' POST');
const page=key=>html(path,key);
const actionForm=(text,kind)=>tokens(text).find(f=>f.body.includes('name="action" value="'+kind+'"'));
const run=async(kind,key=alice,extra={})=>{const f=actionForm(await page(key),kind);assert.ok(f,kind);return send({action:kind,token:f.token,...extra},key);};
const beforeIdentity=sql.prepare('SELECT * FROM island_passports').all();
assert.equal((await get(path,'')).status,200);assert.ok(!(await page('')).includes('name="token"'));
assert.equal((await send({action:'start',token:'x'},'')).status,403);
assert.match(await html('/dock/career'),/href="\/dock\/career\/work"/);assert.match(await html('/dock/career'),/data-town-cafe/);
const first=actionForm(await page(alice),'start'),stale=actionForm(await page(alice),'start');
assert.equal((await send({action:'start',token:first.token},bob)).status,403);
assert.equal((await send({action:'start',token:first.token},alice,true)).status,403);
assert.equal((await send({action:'start',token:first.token,wage:999})).status,400);
assert.equal((await send({action:'start',token:first.token})).status,303);
assert.equal((await send({action:'start',token:stale.token})).status,409);
assert.equal((await send({action:'start',token:first.token})).status,303);
assert.equal(coins(alice),0);
const serveEarly=await jobsIssue(DB,alice,'serve',(await jobsState(DB,alice)).revision);
assert.equal((await send({action:'serve',token:serveEarly})).status,409);
assert.equal((await run('prepare',alice,{drink:'tea',method:'brew'})).status,422);
assert.equal((await jobsState(DB,alice)).served,0);assert.equal(coins(alice),0);
// Leaving the cafe and reloading preserves both account-owned state and original drinks.
const saved=await jobsState(DB,alice);await html('/dock/career');assert.deepEqual(await jobsState(DB,alice),saved);
async function finish(key,skip=0){
 let finalToken;
 for(let i=skip;i<3;i++){
  const form=actionForm(await page(key),'prepare');const another=actionForm(await page(key),'prepare');
  assert.equal((await send({action:'prepare',token:form.token,drink:jobsOrders[i].drink,method:jobsOrders[i].method},key)).status,303);
  assert.equal((await send({action:'prepare',token:another.token,drink:jobsOrders[i].drink,method:jobsOrders[i].method},key)).status,409);
  assert.ok((await page(key)).includes('jobs.ready'));
  const serve=actionForm(await page(key),'serve');finalToken=serve.token;
  if(i===2){const parallel=await Promise.all([send({action:'serve',token:serve.token},key),send({action:'serve',token:serve.token},key)]);assert.ok(parallel.some(r=>r.status===303));assert.ok(parallel.every(r=>[303,409].includes(r.status)));}else assert.equal((await send({action:'serve',token:serve.token},key)).status,303);
  if(i===2){const parallel=await Promise.all([send({action:'serve',token:serve.token},key),send({action:'serve',token:serve.token},key)]);assert.ok(parallel.some(r=>r.status===303));assert.ok(parallel.every(r=>[303,409].includes(r.status)));}else assert.equal((await send({action:'serve',token:serve.token},key)).status,303);
 }
 return finalToken;
}
const final=await finish(alice);
assert.equal(coins(alice),12);assert.equal((await jobsState(DB,alice)).status,'completed');
assert.equal(ledger(alice).filter(x=>x.kind==='job_income').length,1);
const receipt=ledger(alice).find(x=>x.kind==='job_income');const event=JSON.parse(receipt.reference);
assert.equal(event.source,'player');assert.equal(event.completedOrders,3);assert.equal(event.countedInIndices,false);assert.equal(event.wage,12);
assert.equal(sql.prepare("SELECT knowledge FROM island_character_growth WHERE visitor_key=? AND source=?").get(alice,'barista:'+(await jobsState(DB,alice)).id).knowledge,3);
assert.equal((await send({action:'serve',token:final},bob)).status,403);
assert.match(await page(alice),/jobs.complete/);assert.match(await html('/dock/collection'),/collection.job_incomeAction/);
// Cancel has no partial wages/XP and invalidates outstanding forms.
assert.equal((await run('start',bob)).status,303);const old=actionForm(await page(bob),'prepare');
assert.equal((await run('cancel',bob)).status,303);assert.equal(coins(bob),0);
assert.equal((await send({action:'prepare',token:old.token,drink:'coffee',method:'brew'},bob)).status,409);
assert.match(await page(bob),/jobs.cancelled/);
for(let n=0;n<2;n++){assert.equal((await run('start')).status,303);await finish(alice);}
assert.equal(coins(alice),36);assert.match(await page(alice),/jobs.limit/);
const capToken=await jobsIssue(DB,alice,'start',(await jobsState(DB,alice)).revision);
assert.equal((await send({action:'start',token:capToken})).status,409);
// A rolling window, not a midnight reset. Expired action tokens don't pay.
clock+=3600000;assert.match(await page(alice),/jobs.limit/);
clock+=jobsConfig.window;assert.equal((await send({action:'start',token:capToken})).status,409);
assert.equal((await run('start')).status,303);
const expired=actionForm(await page(alice),'prepare');clock+=1800001;
assert.equal((await send({action:'prepare',token:expired.token,drink:'coffee',method:'brew'})).status,409);
await finish(alice);assert.equal(coins(alice),48);
// Aborted atomic batch: wallet overflow cannot leave completion, ledger or XP behind.
assert.equal((await run('start',bob)).status,303);
for(let n=0;n<3;n++){
 assert.equal((await run('prepare',bob,{drink:jobsOrders[n].drink,method:jobsOrders[n].method})).status,303);
 if(n<2)assert.equal((await run('serve',bob)).status,303);
}
sql.prepare('INSERT OR REPLACE INTO island_collection_wallets(visitor_key,coins) VALUES(?,999999)').run(bob);
assert.equal((await run('serve',bob)).status,409);assert.equal((await jobsState(DB,bob)).status,'active');assert.equal(ledger(bob).length,0);
sql.prepare('UPDATE island_collection_wallets SET coins=0 WHERE visitor_key=?').run(bob);
assert.equal((await run('serve',bob)).status,303);assert.equal(coins(bob),12);
// Optional XP storage is not required and does not cause a new schema/backfill.
for(const row of sql.prepare("SELECT name FROM sqlite_master WHERE type='trigger' AND name LIKE 'character_growth_%'").all())sql.exec('DROP TRIGGER '+row.name);
sql.exec('DROP TABLE island_character_growth');
assert.equal((await run('start',visitor)).status,303);await finish(visitor);assert.equal(coins(visitor),12);
assert.deepEqual(sql.prepare('SELECT * FROM island_passports').all(),beforeIdentity);
assert.equal(sql.prepare('SELECT count(*) n FROM island_collection_inventory').get().n,0);
assert.equal(sql.prepare('SELECT count(*) n FROM island_economy_snapshots').get().n,0);
Date.now=originalNow;
const report=audit.report();assert.equal(report.missing.length,0,JSON.stringify(report.missing.slice(0,5)));
console.log('Bear Jobs: interaction, wages, replay/stale tokens, owner isolation, CSRF, cancellation, rolling quota, expiry, atomic rollback, optional XP, existing cafe, ledger and bilingual routes passed.');
