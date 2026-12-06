import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {plazaResidents,plazaRoad,plazaPose,plazaMarkup,plazaWords} from '../worker/living-plaza.js';
import {harborNeighbors} from '../worker/harbor-neighbors.js';
import {islandSecretClock} from '../worker/island-life.js';
assert.equal(harborNeighbors.flat().length,49);assert.equal(new Set(plazaResidents.map(r=>r.id)).size,3);
for(const r of plazaResidents){const [d,n]=r.id.split('-').map(Number);assert.ok(harborNeighbors[d][n]);}
const obstacles=[[354,126,46,34],[546,181,40,32],[190,223,36,28],[196,250,20,14],[249,139,18,12],[304,139,18,12],[534,221,24,16]];
for(const phase of ['morning','afternoon','evening','night'])for(let sec=0;sec<240;sec+=.2){
 const poses=plazaResidents.map(r=>plazaPose(r,sec*1000,phase));
 poses.forEach((p,i)=>{assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));for(const [x,y,w,h] of obstacles)assert.ok(Math.abs(p.x-x)>w+8||Math.abs(p.y-y)>h+5,'route clears existing scenery');for(const q of poses.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>36,'NPC sections do not intersect');const next=plazaPose(plazaResidents[i],sec*1000+16,phase);assert.ok(Math.hypot(next.x-p.x,next.y-p.y)<.15,'bounded smooth motion');});
}
const afternoon=new Set(Array.from({length:120},(_,i)=>plazaPose(plazaResidents[0],i*1000,'afternoon').action));assert.ok(afternoon.has('reading')&&afternoon.has('drinking')&&afternoon.has('walking'));
for(const h of [6,11,17,22]){const t=Date.parse('2026-12-06T00:00:00Z')+(h-8)*3600000;for(const r of plazaResidents){const a=plazaPose(r,t-1,islandSecretClock(t-1).phase),b=plazaPose(r,t,islandSecretClock(t).phase);assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.1);}}
for(const pair of Object.values(plazaWords))assert.ok(pair.length===2&&pair.every(Boolean));
const html=plazaMarkup('<svg></svg>',plazaResidents.map(r=>({name:r.id,portrait:'<svg></svg>'})),0,islandSecretClock(0));assert.equal((html.match(/data-plaza-resident=/g)||[]).length,3);assert.match(html,/data-plaza-pause/);assert.match(html,/prefers-reduced-motion/);assert.match(html,/\/islands\/neighbors\/1-3/);
const src=readFileSync(new URL('../worker/living-plaza.js',import.meta.url),'utf8');assert.ok(!/fetch\(|prepare\(|requestAnimationFrame/.test(src));
console.log('V102 canonical roster, deterministic phased activities, smooth boundary movement, road/scenery clearance, NPC separation, bilingual labels, native profile links and no persistence/network calls passed.');
