// Extracted from Nomad House's waypoint traversal. Shared projection/controllers stay scene-owned.
export function livingMotion(options){
 const {place,arrive=()=>{},reduced=()=>false,validate=()=>true}=options;
 let position=[...(options.position||[0,0])],queue=[],segment=0,from=[...position],start=null,frame=0,running=false,paused=false,resolve=null;
 const raf=options.raf||requestAnimationFrame,caf=options.caf||cancelAnimationFrame;
 function stop(result=false){caf(frame);frame=0;running=false;const done=resolve;resolve=null;done?.(result);}
 function tick(now){frame=0;if(!running||paused)return;if(start===null)start=now;
  const dest=queue[segment],duration=Math.max(260,Math.min(1000,Math.hypot(dest[0]-from[0],dest[1]-from[1])*210)),t=reduced()?1:Math.min(1,(now-start)/duration);
  position=[from[0]+(dest[0]-from[0])*t,from[1]+(dest[1]-from[1])*t];place(...position);
  if(t===1){segment++;from=[...position];start=null;if(segment===queue.length){stop(true);arrive();return;}}
  frame=raf(tick);
 }
 return {
  travel(points){stop(false);if(!Array.isArray(points)||!points.length||points.some(p=>!Array.isArray(p)||p.length<2||!p.every(Number.isFinite))||!validate([position,...points]))return Promise.resolve(false);
   queue=points.map(p=>p.slice(0,2));segment=0;from=[...position];start=null;running=true;
   const promise=new Promise(r=>resolve=r);
   if(reduced()){position=[...queue.at(-1)];place(...position);stop(true);arrive();}else if(!paused)frame=raf(tick);return promise;
  },
  pause(){paused=true;caf(frame);frame=0;from=[...position];start=null;},
  resume(){paused=false;if(running&&!frame)frame=raf(tick);},
  cancel(){stop(false);},
  position:()=>[...position],busy:()=>running
 };
}
// Sample authored corridors against a scene's actual furniture footprint.
export function livingClearRoute(points,obstacles,padding=.22){
 if(!points.length||points.some(p=>p.some(v=>!Number.isFinite(v))))return false;
 for(let n=1;n<points.length;n++){
  const a=points[n-1],b=points[n],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.08));
  for(let i=0;i<=steps;i++){const x=a[0]+(b[0]-a[0])*i/steps,z=a[1]+(b[1]-a[1])*i/steps;
   if(x< -4.7||x>4.7||z< -4.5||z>4.8||obstacles.some(o=>Math.abs(x-o.x)<o.w/2+padding&&Math.abs(z-o.z)<o.d/2+padding))return false;
  }
 }return true;
}
