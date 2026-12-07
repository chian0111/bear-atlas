import {cafeMarkup,cafeT,cafeWords} from './living-cafe.js';
import {livingSpecies} from './character-living.js';
export const jobsConfig=Object.freeze({version:'barista-1',wage:12,orders:3,limit:3,window:86400000});
export const jobsOrders=[{npc:'0-1',drink:'coffee',method:'brew'},{npc:'0-2',drink:'tea',method:'steep'},{npc:'0-4',drink:'cocoa',method:'whisk'}];
export const jobsCopy={
 title:['海邊咖啡館 · 幫忙工作','Seaside café · Lend a paw'],entry:['今天想來幫忙嗎？','Would you like to help today?'],intro:['Hugo 把三張飲品單放在吧台：「想試試就來，不用趕。想休息，也隨時可以。」','Hugo leaves three drink orders on the counter. “Join in if you like. Take your time, and rest whenever you wish.”'],
 terms:['三張訂單，一班 12 島幣。約 2–3 分鐘，依自己的步調完成；每 24 小時最多領取三班工資。不需材料、不限時、不必每天來。','Three orders earn 12 coins. Allow about 2–3 minutes at your own pace; at most three paid shifts in any 24 hours. No ingredients, deadline or daily attendance required.'],
 start:['圍上圍裙，開始幫忙','Put on an apron and help'],progress:['已服務的訂單','Orders served'],pay:['完成一班的工資','Wage for a completed shift'],coffee:['熱咖啡','Hot coffee'],tea:['花草茶','Herbal tea'],cocoa:['熱可可','Hot cocoa'],brew:['手沖咖啡','Pour over coffee'],steep:['浸泡茶葉','Steep the tea'],whisk:['攪拌可可','Whisk the cocoa'],
 choose:['看看飲品單，再選一杯製作','Read the order and prepare a drink'],method:['選擇製作方式','Choose how to prepare it'],prepare:['製作這杯飲品','Prepare this drink'],serve:['把飲品送到居民桌上','Bring the drink to the resident'],ready:['飲品準備好了，送到桌上吧。','The drink is ready. Bring it to the table.'],wrong:['Hugo 輕輕提醒：「再看看飲品單和製作方式，試一次就好。」沒有扣款或失去進度。','Hugo gently says, “Have another look at the order and preparation.” Try again; no coins or progress were lost.'],
 order:['這位居民想要','This resident would like'],thanksCoffee:['「謝謝，這杯手沖正好配海風。」居民捧起咖啡，留在桌邊歇一會。','“Thank you! This pour over goes well with the sea breeze.” The resident takes a sip and rests at the table.'],thanksTea:['「這份香氣，讓下午慢了下來。」居民喝了一口茶，向你微笑。','“This fragrance makes the afternoon feel slower.” The resident sips the tea and smiles.'],thanksCocoa:['「暖暖的，謝謝你。」居民捧著可可，朝吧台揮揮手。','“So warm. Thank you.” The resident holds the cocoa and waves to the counter.'],
 complete:['Hugo 收好圍裙：「今天謝謝你。工資已放進你的錢包，去島上走走吧。」','Hugo puts the apron away. “Thank you for today. Your wage is in your wallet. Enjoy the island.”'],cancel:['結束這次幫忙，不領工資','End this shift without pay'],cancelled:['已結束這次幫忙，沒有發薪或扣款。Hugo 說：「下次想來，再來就好。」','The shift ended without wages or charges. Hugo says, “Come back whenever you feel like it.”'],leave:['先離開，保留進度','Leave and keep my progress'],resume:['回吧台繼續幫忙','Resume at the counter'],pause:['隨時可以離開；進度保留，也可以免費取消這班。','Leave whenever you wish. Progress is saved, and cancelling the shift is free.'],
 cafe:['回咖啡館休息','Rest at the café'],map:['回島嶼散步','Walk around the island'],shop:['用工資挑一件小物','Pick a little keepsake'],history:['我的工作紀錄與收據','My shifts and receipts'],empty:['還沒有完成的工作。今天想休息也很好。','No completed shifts yet. Resting today is a good choice too.'],receipt:['已入帳島幣','Coins credited'],limit:['最近 24 小時已完成三班，今天可以安心休息。工資名額會隨完成時間逐班恢復。','Three shifts completed in the last 24 hours. Enjoy a rest; paid shifts become available as each completion leaves the window.'],
 login:['登入島民證，保存工作與工資','Sign in with your passport to save work and wages'],invalid:['操作已更新或失效，請回吧台重試。既有資產與進度保留。','This action changed or expired. Return to the counter and try again. Your assets and progress are preserved.'],unavailable:['吧台暫時無法接單，原本的咖啡館仍可休息。','The counter is temporarily unavailable. You can still rest at the café.'],knowledge:['知識經驗依原有每日上限記錄。','Knowledge experience follows the existing daily cap.'],job_incomeAction:['咖啡師工資','Barista wage'],
};
export const jobsT=(k,tag='span')=>'<'+tag+' data-i18n="jobs.'+k+'">'+jobsCopy[k][0]+'</'+tag+'>';
const jobsStateScene='jobs:barista:v1:state',jobsActionScene=token=>'jobs:barista:v1:action:'+token;
export async function jobsReady(db){try{return(await db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table' AND name IN ('island_adventure_actions','island_collection_wallets','island_collection_ledger')").first())?.n===3;}catch{return false;}}
export async function jobsState(db,key){const row=await db.prepare('SELECT event FROM island_adventure_actions WHERE visitor_key=? AND scene=?').bind(key,jobsStateScene).first();return row?JSON.parse(row.event):null;}
export async function jobsIssue(db,key,kind,revision,now=Date.now()){
 const token=crypto.randomUUID();await db.prepare('INSERT INTO island_adventure_actions(visitor_key,scene,token,event,period,expires_at) VALUES(?,?,?,?,?,?)').bind(key,jobsActionScene(token),token,JSON.stringify({kind,revision}),'issued',now+1800000).run();return token;
}
export async function jobsApply(db,key,profile,f,now=Date.now()){
 const token=f.get('token');if(!/^[a-f0-9-]{36}$/i.test(token||''))return{status:403};
 const op=await db.prepare('SELECT * FROM island_adventure_actions WHERE visitor_key=? AND scene=? AND token=?').bind(key,jobsActionScene(token),token).first();
 if(!op)return{status:403};const action=JSON.parse(op.event);if(action.kind!==f.get('action'))return{status:403};
 if(op.consumed_at!==null)return{status:303,replay:true};if(op.expires_at<=now)return{status:409};
 const state=await jobsState(db,key);if((state?.revision||0)!==action.revision)return{status:409};
 const kind=action.kind,active=state?.status==='active';
 if(kind==='start'?active:!active)return{status:409};if(!['start','prepare','serve','cancel'].includes(kind))return{status:400};
 const next={...state,revision:action.revision+1,updated_at:now};let paid=false;
 if(kind==='start')Object.assign(next,{id:crypto.randomUUID(),status:'active',served:0,prepared:false,started_at:now,wage:jobsConfig.wage,version:jobsConfig.version,species:livingSpecies(profile)});
 if(kind==='cancel'){next.status='cancelled';next.prepared=false;}
 if(kind==='prepare'){
  if(state.prepared)return{status:409};const order=jobsOrders[state.served];
  if(f.get('drink')!==order.drink||f.get('method')!==order.method)return{status:422};next.prepared=true;
 }
 if(kind==='serve'){
  if(!state.prepared)return{status:409};next.served++;next.prepared=false;
  if(next.served===jobsConfig.orders){next.status='completed';next.completed_at=now;paid=true;}
 }
 const valid="EXISTS(SELECT 1 FROM island_adventure_actions WHERE visitor_key=? AND scene=? AND token=? AND consumed_at IS NULL AND expires_at>?)",validArgs=[key,jobsActionScene(token),token,now];
 const quota=kind==='start'?" AND (SELECT count(*) FROM island_collection_ledger WHERE visitor_key=? AND kind='job_income' AND happened_at>?)<?":'',quotaArgs=kind==='start'?[key,now-jobsConfig.window,jobsConfig.limit]:[];
 const marker="EXISTS(SELECT 1 FROM island_adventure_actions WHERE visitor_key=? AND scene=? AND token=? AND period=?)",markerArgs=[key,jobsStateScene,token,String(next.revision)];
 const event=JSON.stringify(next);
 const statements=[state?
 db.prepare('UPDATE island_adventure_actions SET token=?,event=?,period=?,consumed_at=? WHERE visitor_key=? AND scene=? AND period=? AND '+valid+quota).bind(token,event,String(next.revision),now,key,jobsStateScene,String(action.revision),...validArgs,...quotaArgs):
 db.prepare('INSERT INTO island_adventure_actions(visitor_key,scene,token,event,period,consumed_at,expires_at) SELECT ?,?,?,?,?,?,4102444800000 WHERE '+valid+' AND NOT EXISTS(SELECT 1 FROM island_adventure_actions WHERE visitor_key=? AND scene=?)'+quota).bind(key,jobsStateScene,token,event,String(next.revision),now,...validArgs,key,jobsStateScene,...quotaArgs)];
 statements.push(db.prepare("UPDATE island_adventure_actions SET consumed_at=?,period='applied' WHERE visitor_key=? AND scene=? AND token=? AND consumed_at IS NULL AND "+marker).bind(now,key,jobsActionScene(token),token,...markerArgs));
 if(paid){
  // A single service receipt is also the wage transfer; never count it again as goods revenue/output.
  const receipt=JSON.stringify({source:'player',service:'barista',shift:state.id,completedOrders:3,wage:state.wage,version:state.version,countedInIndices:false});
  statements.push(db.prepare("INSERT INTO island_collection_ledger(operation_id,visitor_key,kind,quantity_delta,coin_delta,reference,happened_at) SELECT ?,?,'job_income',0,?,?,? WHERE "+marker).bind('barista:'+state.id,key,state.wage,receipt,now,...markerArgs));
  statements.push(db.prepare('INSERT OR IGNORE INTO island_collection_wallets(visitor_key) SELECT ? WHERE '+marker).bind(key,...markerArgs));
  statements.push(db.prepare('UPDATE island_collection_wallets SET coins=coins+? WHERE visitor_key=? AND '+marker).bind(state.wage,key,...markerArgs));
  const xp=await db.prepare("SELECT 1 n FROM sqlite_master WHERE type='table' AND name='island_character_growth'").first();
  if(xp)statements.push(db.prepare("INSERT INTO island_character_growth(visitor_key,species,source,knowledge,wealth,happened_at,day) SELECT ?,?,?,3,1,?,date(?/1000,'unixepoch','+8 hours') WHERE "+marker).bind(key,state.species,'barista:'+state.id,now,now,...markerArgs));
 }
 try{const result=await db.batch(statements);return{status:result[0].meta.changes?303:409};}catch{return{status:409};}
}
export const jobsCss=`.bear-jobs{max-width:900px;margin:auto;color:#29483c;font-size:1rem;overflow-wrap:anywhere}.bear-jobs p{line-height:1.8}.bear-jobs h1{font-size:clamp(1.5rem,4vw,2.4rem)}.bear-jobs h2{font-size:1.2rem}.bear-jobs nav,.jobs-actions{display:flex;gap:12px;flex-wrap:wrap;margin:16px 0}.bear-jobs a,.bear-jobs button,.bear-jobs select{font:inherit;font-size:1rem;min-height:48px;border-radius:12px;padding:10px 14px;max-width:100%}.bear-jobs a,.bear-jobs button{display:inline-flex;align-items:center;border:1px solid #aabda1;background:#eaf0df;color:#29483c;text-decoration:none;cursor:pointer}.bear-jobs button{background:#315b48;color:#fff9e9}.bear-jobs label{display:grid;gap:8px;margin:14px 0}.bear-jobs :focus-visible{outline:3px solid #ab743f;outline-offset:3px}.jobs-counter,.jobs-note{padding:20px;border:1px solid #c4cfb9;border-radius:20px;background:#fbf8ed;margin:18px 0}.jobs-scene{position:relative;overflow:hidden;border-radius:22px;background:#dce8d9}.jobs-scene>svg{width:100%;height:auto;display:block}.jobs-person{position:absolute;bottom:13%;left:58%;width:15%;max-width:110px}.jobs-person>svg{width:100%;height:auto}.jobs-player{left:36%;bottom:20%}.jobs-hugo{left:17%;bottom:21%}.jobs-drink{position:absolute;left:69%;bottom:12%;font-size:clamp(18px,4vw,36px)}.bear-jobs progress{width:100%;accent-color:#527a59}.bear-jobs form{margin:8px 0}.bear-jobs summary{min-height:48px;cursor:pointer}.jobs-feedback{display:flex;gap:12px;align-items:center}.jobs-sipping{position:relative;flex:0 0 70px}.jobs-sipping>svg{width:70px;height:90px}.jobs-sipping>span{position:absolute;right:0;bottom:10px;font-size:24px;animation:jobs-sip 2s ease-in-out 2}@keyframes jobs-sip{50%{transform:translate(-12px,-22px) rotate(-10deg)}}@media(prefers-reduced-motion:reduce){.jobs-sipping>span{animation:none}}.bear-jobs code{display:block;font-size:.875rem;overflow-wrap:anywhere}.bear-jobs time{font-size:.875rem}.jobs-note[role=alert]{border-color:#aa7953}@media(max-width:500px){.jobs-counter{padding:14px}.jobs-actions>*{flex:1}.bear-jobs button{width:100%;justify-content:center}}`;
export async function jobsRoute(request,env,url,ctx){
 const {key,profile,page,parse,redirect,scene,hugo,player,resident}=ctx,db=env.DB,now=Date.now();
 const nav='<nav><a href="/dock/career">'+jobsT('cafe')+'</a><a href="/world?at=1">'+jobsT('map')+'</a><a href="/dock/shop">'+jobsT('shop')+'</a></nav>';
 const render=(body,status=200)=>page('<style>'+jobsCss+'</style><section class="bear-jobs" data-bear-jobs>'+jobsT('title','h1')+body+nav+'</section>',status);
 if(!['GET','POST'].includes(request.method))return render(jobsT('invalid','p'),405);
 if(!profile)return render('<a href="/passport?next=%2Fdock%2Fcareer%2Fwork">'+jobsT('login')+'</a>',request.method==='POST'?403:200);
 if(!await jobsReady(db))return render(jobsT('unavailable','p'),503);
 let wrong=false;
 if(request.method==='POST'){
  const parsed=await parse(request,url,1800);if(!parsed.fields)return render(jobsT('invalid','p'),parsed.status);const f=parsed.fields;
  const allowed=f.get('action')==='prepare'?['action','token','drink','method']:['action','token'];
  if([...f.keys()].some(k=>!allowed.includes(k)||f.getAll(k).length!==1))return render(jobsT('invalid','p'),400);
  const result=await jobsApply(db,key,profile,f,now);
  if(result.status===303)return redirect('/dock/career/work#jobs-counter');
  if(result.status!==422)return render(jobsT('invalid','p')+'<a href="/dock/career/work">'+jobsT('resume')+'</a>',result.status);wrong=true;
 }
 const state=await jobsState(db,key),active=state?.status==='active';
 const form=async(kind,label,extra='')=>'<form method="post" action="/dock/career/work"><input type="hidden" name="action" value="'+kind+'"><input type="hidden" name="token" value="'+await jobsIssue(db,key,kind,state?.revision||0,now)+'">'+extra+'<button>'+jobsT(label)+'</button></form>';
 const order=jobsOrders[Math.min(state?.served||0,2)],last=state?.served?jobsOrders[state.served-1]:null;
 const person=resident(active?order.npc:last?.npc||jobsOrders[0].npc);
 let body=(active&&state.served===0?'<details><summary>'+jobsT('pay')+'</summary>'+jobsT('intro','p')+jobsT('terms','p')+'</details>':jobsT('intro','p')+jobsT('terms','p'))+'<div class="jobs-scene">'+scene+'<span class="jobs-person jobs-hugo">'+hugo+'</span><span class="jobs-person jobs-player">'+player+'</span><span class="jobs-person">'+person.portrait+'</span>'+((state?.prepared||state?.status==='completed')?'<span class="jobs-drink" aria-hidden="true">'+((state?.prepared?order:last).drink==='tea'?'🍵':'☕')+'</span>':'')+'</div><section class="jobs-counter" id="jobs-counter">';
 if(wrong)body+='<p class="jobs-note" role="alert">'+jobsT('wrong')+'</p>';
 if(active&&state.served===0){
  const config={id:state.id,revision:state.revision,prepared:state.prepared,words:cafeWords,prepareToken:state.prepared?null:await jobsIssue(db,key,'prepare',state.revision,now),serveToken:await jobsIssue(db,key,'serve',state.revision+(state.prepared?0:1),now)};
  body+=cafeMarkup(player,resident('0-1').portrait,config,ctx.phase||'afternoon')+'<details data-cafe-fallback><summary>'+cafeT('simple')+'</summary>';
 }
 if(active){
  body+='<p>'+jobsT('progress')+' '+state.served+' / 3</p><progress max="3" value="'+state.served+'">'+state.served+'/3</progress><p>'+jobsT('pay')+' '+state.wage+'</p>';
  if(last){const served=resident(last.npc);body+='<div class="jobs-feedback" role="status"><span class="jobs-sipping" aria-hidden="true">'+served.portrait+'<span>☕</span></span><div><strong translate="no">'+served.name+'</strong>'+jobsT('thanks'+last.drink[0].toUpperCase()+last.drink.slice(1),'p')+'</div></div>';}
  body+='<h2><span translate="no">'+person.name+'</span> · '+jobsT('order')+' '+jobsT(order.drink)+'</h2>';
  if(state.prepared)body+=jobsT('ready','p')+await form('serve','serve');
  else body+=await form('prepare','prepare','<label>'+jobsT('choose')+'<select name="drink">'+['coffee','tea','cocoa'].map(k=>'<option value="'+k+'" data-i18n="jobs.'+k+'">'+jobsCopy[k][0]+'</option>').join('')+'</select></label><label>'+jobsT('method')+'<select name="method">'+['brew','steep','whisk'].map(k=>'<option value="'+k+'" data-i18n="jobs.'+k+'">'+jobsCopy[k][0]+'</option>').join('')+'</select></label>');
  body+=jobsT('pause','p')+'<a href="/dock/career">'+jobsT('leave')+'</a><details><summary>'+jobsT('cancel')+'</summary>'+await form('cancel','cancel')+'</details>';
  if(state.served===0)body+='</details>';
 }else{
  if(state?.status==='completed')body+='<div role="status">'+jobsT('complete','p')+jobsT('thanksCocoa','p')+'<p>'+jobsT('receipt')+' +'+state.wage+'</p><code>'+state.id+'</code></div>';
  if(state?.status==='cancelled')body+='<p role="status">'+jobsT('cancelled')+'</p>';
  const count=(await db.prepare("SELECT count(*) n FROM island_collection_ledger WHERE visitor_key=? AND kind='job_income' AND happened_at>?").bind(key,now-jobsConfig.window).first()).n;
  body+=count>=jobsConfig.limit?jobsT('limit','p'):await form('start','start');
 }
 body+='</section><details><summary>'+jobsT('history')+'</summary>';
 const records=(await db.prepare("SELECT operation_id,coin_delta,happened_at FROM island_collection_ledger WHERE visitor_key=? AND kind='job_income' ORDER BY happened_at DESC,operation_id LIMIT 20").bind(key).all()).results;
 body+=records.length?records.map(r=>'<article class="jobs-note"><p>'+jobsT('receipt')+' +'+r.coin_delta+'</p><time>'+new Date(r.happened_at+28800000).toISOString().slice(0,16).replace('T',' ')+' Asia/Taipei</time><code>'+r.operation_id+'</code></article>').join(''):jobsT('empty','p');
 return render(body+'</details><script type="application/json" data-jobs-state>'+JSON.stringify(state).replaceAll('<','\\u003c')+'</script>',wrong?422:200);
}
