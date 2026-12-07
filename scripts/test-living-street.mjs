import assert from 'node:assert/strict';
import {streetGeometry,streetPath,streetModel,streetMarkup,streetWords} from '../worker/living-street.js';
import {livingClearRoute} from '../worker/living-interaction.js';
import {i18nCatalog} from '../worker/i18n-catalog.js';
for(let i=0;i<streetGeometry.nodes.length;i++)for(let j=0;j<streetGeometry.nodes.length;j++){
 const route=streetPath(streetGeometry.nodes[i],j,streetGeometry);assert.deepEqual(route.at(-1),streetGeometry.nodes[j]);assert.ok(livingClearRoute(route,streetGeometry.obstacles),i+' to '+j);
}
assert.deepEqual(streetPath([0,1],999,streetGeometry),[]);assert.ok(!livingClearRoute([[0,1],[2,-2.4]],streetGeometry.obstacles));
const groups=streetModel();assert.equal(groups.filter(g=>g.id==='cafe').length,1);assert.equal(groups.filter(g=>g.id==='cottage').length,1);assert.ok(groups.reduce((n,g)=>n+g.boxes.length,0)<140);
for(const g of groups)for(const b of g.boxes)assert.ok([b.x,b.z,b.w,b.d,b.h,b.y].every(Number.isFinite));
const page=streetMarkup('<svg/>','<svg/>','<svg/>');assert.equal((page.match(/data-street-player /g)||[]).length,1);assert.equal((page.match(/class="street-person"/g)||[]).length,2);assert.match(page,/data-street-stop/);for(const[k,v]of Object.entries(streetWords))assert.equal(i18nCatalog['street.'+k].en,v[1]);
console.log('Street graph: all64 node-pair routes clear buildings/bench/trees; blocked direct crossing rejected; bounded solid model, existing two-NPC roster, one player and complete bilingual controls passed.');
