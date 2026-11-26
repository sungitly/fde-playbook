import * as T from './vendor/three.module.js';
import { createFanCache } from './fan-cache.js';
import { cubeFaces, home, initialYaw, initialPitch, fov, sites } from './coordinates.js';
const {clamp}=T.MathUtils;

// These six views were rendered by this room's own camera. Only rotation at the
// precise capture point is eligible for the cache; any displacement uses the world.
async function loadDoorway(origin){
 const loader=new T.TextureLoader(),room=new T.Scene();
 await Promise.all(cubeFaces.map(async face=>{
   const texture=await loader.loadAsync(new URL('./panorama/'+face.name+'.webp',import.meta.url).href);
   texture.colorSpace=T.SRGBColorSpace;
   const direction=new T.Vector3(...face.dir),up=new T.Vector3(...face.up);
   const right=direction.clone().cross(up).normalize();
   const geometry=new T.PlaneGeometry(2,2);
   const object=new T.Mesh(geometry,new T.MeshBasicMaterial({map:texture,toneMapped:false,depthWrite:false}));
   object.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,direction.clone().negate()));
   object.position.copy(origin).addScaledVector(direction,12);object.scale.setScalar(12.002);room.add(object);
 }));
 return room;
}

export async function createVault(mount,pins,onPick){
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const origin=new T.Vector3(...home),head=origin.clone(),target=new T.Vector3(),dest=new T.Vector3();
 const camera=new T.PerspectiveCamera(fov,1,.045,65),viewTarget=new T.Vector3();
 camera.position.copy(origin);
 const doorway=await loadDoorway(origin);mount.replaceChildren(renderer.domElement);
 const ray=new T.Raycaster(),pointer=new T.Vector2(),ndc=new T.Vector3(),keys=new Set();
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const status=document.querySelector('#sceneStatus');
 let world=null,fanCache=null,pending=null,failed=false,state={},raf=0,last=0,gesture=null;
 let yaw=initialYaw,pitch=initialPitch,orbit=0,tilt=0,zoom=1,spread=.30;
 let ratio=1,fastRatio=1,slowFrames=0,usingLowResolution=false,stationaryFrame=false;
 const baseView=()=>viewTarget.set(head.x+6*Math.sin(yaw),head.y+6*Math.tan(pitch),head.z-6*Math.cos(yaw));
 baseView();camera.lookAt(viewTarget);
 const quality=document.querySelector('#walkQuality');
 const gl=renderer.getContext();
 const info=gl.getExtension('WEBGL_debug_renderer_info');
 const software=info && /swiftshader|llvmpipe|softpipe|software renderer|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
 let slowDevice=!!software,lateFrames=0,walkProxy=null,walkLoad=null,walkFailed=false;
 const wantsProxy=()=>!walkFailed&&(quality.value==='light'||(quality.value==='auto'&&slowDevice));
 function prepareWalk(){
   if(walkLoad||walkFailed)return;
   const url=path=>new URL(path,import.meta.url).href;
   const anchors=[
     {p:home, url:url('./walk-views/home/'),colors:url('./panorama/')},
     {p:[-.78,home[1],2.70],url:url('./walk-views/front-middle/')},
     {p:[-.65,home[1],.35],url:url('./walk-views/middle/')},
     {p:[-.65,home[1],-2.30],url:url('./walk-views/rear/')},
     {p:[1.55,home[1],2.8],url:url('./walk-views/east-aisle/')},
     {p:[-2.50,home[1],2.4],url:url('./walk-views/west-aisle/')}
   ];
   walkLoad=import('./walk-proxy.js').then(m=>m.loadWalkProxy(T,anchors)).then(proxy=>{
     walkProxy=proxy;wake();
   }).catch(error=>{walkFailed=true;console.warn('轻量漫游无法载入',error);if(state.inside&&!isHome())prepareWorld();wake()});
 }
 quality.onchange=()=>{if(wantsProxy())prepareWalk();else if(!isHome())prepareWorld();wake()};
 const isHome=()=>state.selected===null&&head.distanceToSquared(origin)<.000001;
 function highRatio(){return Math.min(devicePixelRatio,1.5,Math.sqrt(1750000/(mount.clientWidth*mount.clientHeight)))}
 function pixelRatio(value){if(Math.abs(ratio-value)>.025){ratio=value;renderer.setPixelRatio(value)}}
 function wake(){if(!raf&&state.inside&&!document.hidden)raf=requestAnimationFrame(tick)}
 function prepareWorld(){
   if(pending||failed)return pending;
   status.textContent='正在准备库内近景…';status.hidden=false;
   pending=import('./world.js').then(m=>m.buildScene(renderer)).then(async result=>{
     result.focus(state.selected);result.fan(spread);result.rank(!!state.ranked);
     if(renderer.compileAsync)await renderer.compileAsync(result.scene,camera);
     world=result;fanCache=createFanCache(renderer,world);world.focus(state.selected);world.rank(!!state.ranked);world.fan(spread);renderer.shadowMap.needsUpdate=true;status.hidden=true;wake();
   }).catch(e=>{failed=true;pending=null;status.textContent='近景载入失败，点此重试';status.hidden=!state.inside;console.warn(e)});
   return pending;
 }
 status.onclick=()=>{failed=false;prepareWorld()};
 function resize(){
   const width=mount.clientWidth,height=mount.clientHeight;if(!width||!height)return;
   camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);
   fastRatio=Math.min(highRatio(),Math.sqrt(590000/(width*height)));pixelRatio(highRatio());wake();
 }
 function reset(){head.copy(origin);yaw=initialYaw;pitch=initialPitch;orbit=tilt=0;zoom=1;wake()}
 function update(next){
   if(next.ranked!==state.ranked||next.selected!==state.selected)fanCache?.invalidate();
   if(next.selected!==state.selected){orbit=tilt=0;zoom=1}
   if((state.selected!=null&&next.selected===null)||(next.panel==='route'&&state.panel!=='route'))reset();
   if(next.panel==='route'&&state.panel!=='route'){camera.position.copy(origin);baseView()}
   state={...next};world?.rank(state.ranked);world?.focus(state.selected);
   if(state.inside&&state.selected!==null)prepareWorld();
   if(!state.inside){keys.clear();gesture=null;last=0;status.hidden=true;reset();camera.position.copy(origin);baseView();camera.lookAt(viewTarget)}
   wake();
 }
 function move(forward,sideways){
   if(wantsProxy())prepareWalk();else prepareWorld();
   const x=clamp(head.x+Math.sin(yaw)*forward+Math.cos(yaw)*sideways,-4.85,4.65);
   const z=clamp(head.z-Math.cos(yaw)*forward+Math.sin(yaw)*sideways,-3.00,home[2]);
   // Leave a continuous central aisle; prevent the eye crossing the large storage racks.
   const blocked=(z<2.1&&z>-.25&&x>1.95)||(z<1.1&&z>-.9&&x< -2.5)||(z<-.86&&(x>.48||x< -1.68));
   if(!blocked){head.x=x;head.z=z}wake();
 }
 function labels(){
   for(let i=0;i<pins.length;i++){
     const pin=pins[i],site=sites[i];ndc.set(...site.p);
     ndc.y+=i===4?.17:i===2||i===6?-.19:i===5?.57:1.12;ndc.project(camera);
     pin.hidden=state.selected!==null||ndc.z<0||ndc.z>1||Math.abs(ndc.x)>.965||Math.abs(ndc.y)>.83;
     if(!pin.hidden){const x=Math.round((.5+ndc.x*.5)*mount.clientWidth),y=Math.round((.5-ndc.y*.5)*mount.clientHeight);pin.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)'}
   }
 }
 function tick(now){
   raf=0;if(!state.inside||document.hidden)return;
   const raw=last?now-last:16;last=now;
   const dt=Math.min(raw/1000,.10),k=reduced.matches?1:1-Math.exp(-dt*10);
   if(state.selected===null&&!state.panel&&keys.size){const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));const s=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));if(f||s)move(f*dt*2.2,s*dt*2.2)}
   const fanTarget=state.opened?1:state.selected===5?.06:.30;
   const waitingForDetail=state.selected!==null&&!world;
   const useCache=(!world&&!walkProxy)||(isHome()&&camera.position.distanceToSquared(origin)<.0002)||
     (waitingForDetail&&camera.position.distanceToSquared(origin)<.0002);
   if(useCache){
     camera.position.copy(origin);target.set(origin.x+6*Math.sin(yaw),origin.y+6*Math.tan(pitch),origin.z-6*Math.cos(yaw));viewTarget.copy(target);
   }else if(waitingForDetail){
     dest.copy(camera.position);target.copy(viewTarget);
   }else if(state.selected===null){
     dest.copy(head);target.copy(baseView());camera.position.lerp(dest,k);viewTarget.copy(target);
   }else{
     const site=sites[state.selected],d=site.d*Math.max(1,.9/camera.aspect)*zoom;target.set(...site.p);
     dest.set(target.x+Math.sin(orbit)*d,target.y+(site.above||.22)+Math.sin(tilt)*d,target.z+Math.cos(orbit)*d);dest.y=Math.min(3.65,dest.y);
     camera.position.lerp(dest,k);viewTarget.lerp(target,k);
   }
   if(!useCache&&camera.position.distanceToSquared(dest)<.000006)camera.position.copy(dest);
   if(viewTarget.distanceToSquared(target)<.000006)viewTarget.copy(target);
   camera.lookAt(viewTarget);camera.updateMatrixWorld();
   const travelling=!useCache&&(camera.position.distanceToSquared(dest)>.00001||viewTarget.distanceToSquared(target)>.00001);
   const unfolding=!!world&&!useCache&&Math.abs(fanTarget-spread)>.0005;
   if(unfolding){spread+=(fanTarget-spread)*k;world.fan(spread)}
   const active=!!gesture||keys.size>0||travelling||unfolding;
   if(world&&state.selected===null&&active&&!useCache&&!slowDevice){
     lateFrames=raw>48&&raw<900?lateFrames+1:Math.max(0,lateFrames-1);
     if(lateFrames>=3){slowDevice=true;if(wantsProxy())prepareWalk()}
   }
   const lightWalk=!useCache&&walkProxy&&(!world||(wantsProxy()&&state.selected===null&&active));
   if(lightWalk&&!active&&!world&&!waitingForDetail)prepareWorld();
   const stillFan=!!world&&!useCache&&state.selected===5&&!travelling&&!gesture;
   if(!useCache&&active&&!stillFan){
     if(raw>31&&raw<450)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);
     if(slowFrames>=4){fastRatio=Math.max(Math.min(highRatio(),.57),fastRatio*.85);slowFrames=0}
     pixelRatio(Math.min(highRatio(),fastRatio));usingLowResolution=true;
   }else{pixelRatio(highRatio());usingLowResolution=false}
   if(useCache)renderer.render(doorway,camera);
   else if(lightWalk){walkProxy.update(camera);renderer.render(walkProxy.scene,camera)}
   else if(stillFan)fanCache.draw(camera);
   else renderer.render(world.scene,camera);
   labels();
   if(travelling||unfolding||keys.size){wake();stationaryFrame=false}
   else if(usingLowResolution&&!gesture&&!stationaryFrame){stationaryFrame=true;wake()}
   else if(!active){stationaryFrame=false;last=0}
 }
 function pick(e){
   const rect=mount.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
   ray.setFromCamera(pointer,camera);
   if(world){world.scene.updateMatrixWorld();const hit=ray.intersectObjects(world.pickTargets,true)[0];if(hit){onPick(hit.object.userData.artifact);return}}
   // Camera-aligned proximity picking also works while the detailed models are deferred.
   let best=-1,nearest=Infinity;
   for(let i=0;i<sites.length;i++){const site=sites[i];ndc.set(...site.p);const d=ray.ray.distanceToPoint(ndc);if(d<(i===4||i===5?.7:.48)&&d<nearest){best=i;nearest=d}}
   if(best>=0)onPick(best);
 }
 mount.onpointerdown=e=>{if(e.button!==0)return;gesture={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY};mount.setPointerCapture(e.pointerId);wake()};
 mount.onpointermove=e=>{if(!gesture)return;const dx=e.clientX-gesture.px,dy=e.clientY-gesture.py;gesture.px=e.clientX;gesture.py=e.clientY;
   if(state.selected===null){yaw=clamp(yaw-dx*.004,-1.1,1.16);pitch=clamp(pitch+dy*.003,-.52,.45)}
   else{orbit=clamp(orbit-dx*.006,-.90,.90);tilt=clamp(tilt+dy*.003,-.20,.55)}wake()};
 mount.onpointerup=e=>{if(!gesture)return;const click=Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<5;gesture=null;if(click)pick(e);wake()};
 mount.onpointercancel=()=>{gesture=null;wake()};
 mount.addEventListener('wheel',e=>{if(!state.inside)return;e.preventDefault();if(state.selected===null)move(-e.deltaY*.003,0);else zoom=clamp(zoom+e.deltaY*.001,.7,1.4);wake()},{passive:false});
 const movement=new Set(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown']);
 window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(state.inside&&!state.panel&&state.selected===null&&movement.has(k)&&!e.metaKey&&!e.ctrlKey){e.preventDefault();keys.add(k);wake()}});
 window.addEventListener('keyup',e=>{if(keys.delete(e.key.toLowerCase()))wake()});window.addEventListener('blur',()=>{keys.clear();gesture=null;wake()});document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();gesture=null;last=0;cancelAnimationFrame(raf);raf=0}else wake()});
 new ResizeObserver(resize).observe(mount);resize();
 return {update,reset,advance:()=>move(.65,0)};
}
