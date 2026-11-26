import * as T from './vendor/three.module.js';
import {RoomEnvironment} from './room.js';
import {weapon,brass,wood,jade,dark,box,mesh} from './models.js';
const mount=document.querySelector('#scene'),renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
mount.append(renderer.domElement);renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,150);scene.background=new T.Color('#202c26');
const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pm.fromScene(room,.04).texture;room.dispose();pm.dispose();
const models=[],lamps=[],plinths=[],groups=[],space=6.6;
function mat(color){return new T.MeshStandardMaterial({color,roughness:.9})}
const wall=mat('#26372e'),rail=mat('#614735'),gold=mat('#907557'),pale=mat('#3c5045'),floor=mat('#252c24');
function backdrop(){const c=document.createElement('canvas');c.width=900;c.height=600;const g=c.getContext('2d');g.fillStyle='#354a40';g.fillRect(0,0,900,600);
 for(let l=0;l<6;l++){g.fillStyle=['#43584a','#405649','#3b5145','#34493d','#2e4136','#293c32'][l];g.beginPath();for(let x=0;x<=900;x+=2){const y=232+43*l+30*Math.cos(x/79+l)+18*Math.sin(x/27+l*2)+8*Math.cos(x/14+l);if(x)g.lineTo(x,y);else g.moveTo(x,y)}g.lineTo(900,600);g.lineTo(0,600);g.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t})}
const mural=backdrop();const ringMat=mat('#b09867');const fret=mat('#514534');
for(let i=0;i<8;i++){const bay=new T.Group();scene.add(bay);bay.position.x=i*space;groups.push(bay);
 box(bay,0,.1,-1.06,space,6,.2,wall);mesh(bay,new T.PlaneGeometry(5.7,3.9),mural,0,.37,-.947);
 mesh(bay,new T.TorusGeometry(1.62,.021,6,100),ringMat,0,.38,-.84);
 mesh(bay,new T.TorusGeometry(1.67,.011,6,100),ringMat,0,.38,-.85);
 for(const s of [-1,1]){box(bay,s*3.17,0,-.5,.21,6,.48,wood);box(bay,s*2.79,.34,-.74,.065,4.2,.12,rail);
 for(let j=0;j<5;j++){box(bay,s*(2.13+j*.15),.3,-.77,.026,4,.08,fret)}for(let j=0;j<11;j++)box(bay,s*2.45,-1.5+j*.36,-.72,.7,.026,.08,fret)}
 box(bay,0,-1.62,.12,space,.23,3.4,wood);box(bay,0,-1.52,.12,space,.055,3.46,rail);box(bay,0,-1.67,1.82,space,.035,.07,gold);box(bay,0,2.46,-.45,space,.21,.54,wood);
 box(bay,0,-1.42,.22,3.85,.16,1.09,dark);box(bay,0,-1.32,.22,3.69,.06,.98,brass);
 plinths.push(box(bay,0,-1.26,.22,3.62,.09,.94,jade));for(const s of [-1,1])box(bay,s*.73,-1.11,.06,.07,.29,.12,brass);
 const g=weapon(i);g.position.z=.27;g.userData.homeY=g.position.y;bay.add(g);models.push(g);
 const lamp=new T.MeshBasicMaterial({color:'#786344'});lamps.push(lamp);box(bay,0,-1.215,.7,3.25,.024,.025,lamp);
}
box(scene,22,-2.2,1,90,.3,15,floor);
scene.add(new T.HemisphereLight(0xffebc4,0x929683,1.4));const key=new T.DirectionalLight(0xffdfab,2.7);key.position.set(-3,6,5);scene.add(key);const rim=new T.DirectionalLight(0xaad6c7,1.6);rim.position.set(5,3,-2);scene.add(rim);
const state=window.hallState,reduce=matchMedia('(prefers-reduced-motion:reduce)'),clock=new T.Clock();let pos=5*space,zoom=7,spread=.49,angle=0,desiredAngle=0,lastIndex=5,lastOpen=state.open,drag=null,vis=true;
const ray=new T.Raycaster();function pick(e){const b=mount.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.x)/b.width*2-1,1-(e.clientY-b.y)/b.height*2),camera);const hits=ray.intersectObjects(models,true);if(hits.length){let o=hits[0].object;while(o&&!models.includes(o))o=o.parent;if(o)window.hallPick(models.indexOf(o),true)}}
mount.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,a:desiredAngle};mount.setPointerCapture(e.pointerId)};
mount.onpointermove=e=>{if(drag)desiredAngle=drag.a+(e.clientX-drag.x)*.012};
mount.onpointerup=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;if(Math.abs(dx)<6&&Math.abs(dy)<6)pick(e);else if(Math.abs(dx)>115&&Math.abs(dy)<65)window.hallPick((state.index+(dx<0?1:7))%8,false)};
mount.onpointercancel=()=>drag=null;
function size(){camera.aspect=mount.clientWidth/mount.clientHeight;camera.updateProjectionMatrix();renderer.setSize(mount.clientWidth,mount.clientHeight,false)}new ResizeObserver(size).observe(mount);size();
new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(mount);
function frame(){requestAnimationFrame(frame);if(!vis||document.hidden)return;const dt=Math.min(clock.getDelta(),.08),k=reduce.matches?1:1-Math.exp(-dt*6.2),n=state.index,small=mount.clientWidth<590,wide=state.overview&&!small;
 if(n!==lastIndex){desiredAngle=0;lastIndex=n}if(state.open!==lastOpen){lastOpen=state.open;desiredAngle=0}
 const dest=wide?3.5*space:n*space;pos+=(dest-pos)*k;const distance=wide?Math.max(9,53/(camera.aspect*.60)):small?Math.max(6.4,4.9/camera.aspect/.6):6.65;zoom+=(distance-zoom)*k;
 const center=wide?pos:pos-(small?0:Math.min(2.4,camera.aspect*.57));const y=small&&!wide?-.62:0;camera.position.set(center+.16,y+.68,zoom);camera.lookAt(center,y+.02,0);
 angle+=(desiredAngle-angle)*k;spread+=((state.open?.99:.48)-spread)*k;if(Math.abs(spread-(models[5].userData.prev??0))>.00015){models[5].userData.spread(spread);models[5].userData.prev=spread}
 models.forEach((g,i)=>{groups[i].visible=wide||Math.abs(groups[i].position.x-pos)<Math.max(11,camera.aspect*3);g.rotation.y=i===n?angle:0;const lit=state.ranked&&[0,2,3,5,6].includes(i);g.position.y=g.userData.homeY+(i===n&&state.detail?.13:0);lamps[i].color.set(lit?'#ffbf55':'#736545');plinths[i].material=lit?brass:jade});renderer.render(scene,camera)}
size();frame();window.hallReady=true;
