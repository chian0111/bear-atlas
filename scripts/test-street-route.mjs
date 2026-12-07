import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
const worker=(await import('../worker/index.js')).default;
const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');
for(const f of readdirSync(new URL('../drizzle/',import.meta.url)).filter(f=>f.endsWith('.sql')).sort())sql.exec(readFileSync(new URL('../drizzle/'+f,import.meta.url),'utf8'));
const alice='1'.repeat(48),bob='2'.repeat(48),visitor='3'.repeat(48);
for(const [key,name]of [[alice,'Alice'],[bob,'Bob'],[visitor,'Third']]){sql.prepare('INSERT INTO island_passports VALUES(?,?,?,?,?)').run(key,name,'rabbit','picnic',1);sql.prepare('INSERT INTO island_credentials(visitor_key) VALUES(?)').run(key);}
const DB={prepare(query){const p=sql.prepare(query);function bind(...args){return{first:async()=>p.get(...args),all:async()=>({results:p.all(...args)}),run:async()=>({meta:p.run(...args)}),executeBatch:()=>p.columns().length?{results:p.all(...args)}:{meta:p.run(...args)},bind}}return bind();},async batch(rows){sql.exec('BEGIN');try{const results=rows.map(s=>s.executeBatch());sql.exec('COMMIT');return results;}catch(e){sql.exec('ROLLBACK');throw e;}}};


const before=sql.prepare('SELECT total_changes() n').get().n;
for(const lang of ['zh-TW','en']){const response=await worker.fetch(new Request('https://street.test/world/living-street?lang='+lang,{headers:{Cookie:'atlas_islander='+alice}}),{DB});assert.equal(response.status,200);const page=await response.text();assert.match(page,/data-living-street/);assert.match(page,/data-street-player/);assert.match(page,/street.scene/);}
assert.equal(sql.prepare('SELECT total_changes() n').get().n,before,'street reads do not mutate player or economy state');
const script=await worker.fetch(new Request('https://street.test/living-street.js'),{DB});assert.equal(script.status,200);const code=await script.text();assert.doesNotThrow(()=>new Function(code));
console.log('Street route: bilingual authenticated read-only page, no asset/economy/database writes and valid shared client script passed.');
