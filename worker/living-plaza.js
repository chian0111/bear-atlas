import {i18nCatalog} from './i18n-catalog.js';
// V102: display-only schedule on the existing square road. No storage or AI calls.
export const plazaResidents=[{id:'0-0',start:.33,end:.43,offset:0},{id:'1-3',start:.55,end:.62,offset:21},{id:'2-0',start:.72,end:.78,offset:42}];
export function plazaRoad(t){
 const second=t>.5,u=second?(t-.5)*2:t*2,a=second?[362,209]:[110,276],b=second?[463,197]:[261,221],c=second?[626,164]:[362,209];
 return {x:(1-u)**2*a[0]+2*(1-u)*u*b[0]+u*u*c[0],y:(1-u)**2*a[1]+2*(1-u)*u*b[1]+u*u*c[1]};
}
export function plazaPose(resident,now,phase){
 // Three independent road sections prevent collisions. All phase changes keep positions continuous.
 const period=120,seconds=((now/1000+resident.offset)%period+period)%period;
 const travel=24;
 let t=0,action='resting',direction=1;
 if(seconds<travel){t=(1-Math.cos(Math.PI*seconds/travel))/2;action='walking';}
 else if(seconds<60){t=1;action=phase==='afternoon'?'reading':phase==='morning'?'watching':'resting';}
 else if(seconds<60+travel){t=(1+Math.cos(Math.PI*(seconds-60)/travel))/2;action='walking';direction=-1;}
 else {t=0;action=phase==='afternoon'?'drinking':phase==='morning'?'watching':'resting';}
 return {...plazaRoad(resident.start+(resident.end-resident.start)*t),action,direction};
}
export const plazaWords=Object.fromEntries(Object.entries(i18nCatalog).filter(([k])=>k.startsWith('plaza.')).map(([k,v])=>[k.slice(6),[v['zh-TW'],v.en]]));
export function plazaMarkup(art,people,now,clock){
 const word=k=>'<span data-i18n="plaza.'+k+'" data-plaza-word="'+k+'">'+plazaWords[k][0]+'</span>';
 return '<section class="living-plaza" data-living-plaza data-server-now="'+now+'" data-phase="'+clock.phase+'" aria-labelledby="living-plaza-title"><style>'+plazaCss+'</style><header><h2 id="living-plaza-title">'+word('title')+'</h2><p>'+word('hint')+'</p><span data-plaza-phase>'+word(clock.phase)+'</span> <button type="button" data-plaza-pause aria-pressed="false">'+word('pause')+'</button></header><div class="plaza-stage">'+art+plazaResidents.map((r,i)=>{const p=plazaPose(r,now,clock.phase);return '<a class="plaza-resident" data-plaza-resident="'+r.id+'" aria-label="'+people[i].name+'" href="/islands/neighbors/'+r.id+'" style="left:'+p.x/7.6+'%;top:'+p.y/4.05+'%;z-index:'+Math.round(p.y)+'"><span class="plaza-body">'+people[i].portrait+'</span><strong>'+people[i].name+'</strong><small data-plaza-action>'+word(p.action)+'</small><span class="plaza-prop" aria-hidden="true"></span></a>';}).join('')+'</div><nav class="plaza-roster">'+plazaResidents.map((r,i)=>'<a href="/islands/neighbors/'+r.id+'"><strong>'+people[i].name+'</strong><span data-plaza-summary="'+r.id+'">'+word(plazaPose(r,now,clock.phase).action)+'</span></a>').join('')+'</nav><noscript><p>'+word('fallback')+'</p></noscript></section><script src="/living-plaza.js?v=v102-p1" defer></script>';
}
export const plazaCss=`
.living-plaza{container-type:inline-size;margin:20px 0;border-radius:20px;overflow:hidden;background:#f3f5e9;color:#294638}.plaza-roster{display:flex;gap:8px;padding:12px 18px;flex-wrap:wrap}.plaza-roster a{display:flex;gap:8px;align-items:center;min-height:44px;padding:4px 10px;border-radius:12px;background:#fff;color:#294638;font-size:14px}.living-plaza header{padding:18px}.living-plaza h2{margin:0;font-size:1.3rem}.living-plaza p{font-size:1rem;max-width:65ch}.living-plaza button{min-height:44px;font-size:.9rem}.plaza-stage{position:relative;aspect-ratio:760/405;isolation:isolate;overflow:hidden}.plaza-stage>svg{display:block;width:100%;height:100%}.plaza-resident{position:absolute;transform:translate(-50%,-60px);width:64px;text-align:center;text-decoration:none!important;color:#243f32!important;will-change:left,top}.plaza-body{display:block;width:44px;height:60px;margin:auto;transform-origin:50% 90%}.plaza-body>svg{width:100%;height:100%;max-width:none}.plaza-resident strong,.plaza-resident small{display:block;background:#fffffff0;border-radius:8px;padding:2px;font-size:14px;white-space:nowrap}.plaza-resident[data-action=walking] .plaza-body{animation:plaza-step .65s ease-in-out infinite alternate}.plaza-resident[data-direction="-1"] .plaza-body>svg{transform:scaleX(-1)}.plaza-resident:focus-visible{outline:3px solid #b77e39;outline-offset:4px}.plaza-prop{position:absolute;top:35px;right:4px;font-size:18px}.plaza-resident[data-action=reading] .plaza-prop:after{content:'📖'}.plaza-resident[data-action=drinking] .plaza-prop:after{content:'☕'}.living-plaza[data-phase=evening] .plaza-stage>svg{filter:sepia(.2) brightness(.86)}.living-plaza[data-phase=night] .plaza-stage>svg{filter:brightness(.56) saturate(.72)}.living-plaza[data-paused] .plaza-body{animation:none!important}@keyframes plaza-step{to{transform:translateY(-2px) rotate(2deg)}}@media(prefers-reduced-motion:reduce){.plaza-body{animation:none!important}}@container(max-width:500px){.plaza-resident{width:55px;transform:translate(-50%,-44px)}.plaza-body{width:26px;height:44px}.plaza-resident strong,.plaza-resident small{display:none}.plaza-resident{width:44px}.plaza-roster a{flex:1;flex-direction:column;gap:2px}.plaza-resident strong,.plaza-resident small{font-size:14px}.plaza-prop{top:22px}}
`;
export function plazaClient(residents,pose,clock,words){
 const root=document.querySelector('[data-living-plaza]');if(!root)return;
 const nodes=[...root.querySelectorAll('[data-plaza-resident]')],pause=root.querySelector('[data-plaza-pause]'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const base=Number(root.dataset.serverNow),origin=performance.now();let timer=null,manual=false,frozen=reduced.matches?base:null,hovered=false,focused=false;
 const now=()=>base+performance.now()-origin;
 const english=()=>document.documentElement.lang.startsWith('en');
 function render(){const stamp=frozen??now(),phase=clock(stamp).phase;root.dataset.phase=phase;
 nodes.forEach((node,i)=>{const p=pose(residents[i],stamp,phase);node.style.left=p.x/7.6+'%';node.style.top=p.y/4.05+'%';node.style.zIndex=String(Math.round(p.y));node.dataset.action=p.action;node.dataset.direction=p.direction;node.querySelector('[data-plaza-action]').textContent=words[p.action][english()?1:0];root.querySelector('[data-plaza-summary="'+residents[i].id+'"]').textContent=words[p.action][english()?1:0];});
 root.querySelector('[data-plaza-phase]').textContent=words[phase][english()?1:0];root.querySelectorAll('[data-plaza-word]').forEach(n=>n.textContent=words[n.dataset.plazaWord][english()?1:0]);pause.textContent=words[manual?'resume':'pause'][english()?1:0];
 }
 function sync(){clearInterval(timer);timer=null;const stopped=manual||reduced.matches||hovered||focused;root.toggleAttribute('data-paused',stopped||document.hidden);pause.setAttribute('aria-pressed',String(manual));if(stopped&&frozen===null)frozen=now();if(!stopped)frozen=null;render();if(!stopped&&!document.hidden)timer=setInterval(render,100);}
 pause.addEventListener('click',()=>{manual=!manual;sync();});reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',()=>{clearInterval(timer);timer=null;});window.addEventListener('pageshow',sync);
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 // Pause a focused/pointed-at resident so its existing profile link stays a stable target.
 for(const node of nodes){node.addEventListener('pointerenter',()=>{hovered=true;sync();});node.addEventListener('pointerleave',()=>{hovered=false;sync();});node.addEventListener('focus',()=>{focused=true;sync();});node.addEventListener('blur',()=>{focused=false;sync();});}
 sync();
}
