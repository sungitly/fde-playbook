import * as T from './vendor/three.module.js';
const material=(color,metalness=.35,roughness=.4)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
export const brass=material(0xdcb775,.58),steel=material(0xc6d6d0,.63),wood=material(0x452e23,.08),jade=material(0x326759,.33),silk=material(0x963f30,.13),dark=material(0x202e2a,.3);
export function mesh(parent,geometry,mat,x=0,y=0,z=0){const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m}
export function box(p,x,y,z,w,h,d,m){return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
function rod(p,a,b,r,m,r2=r){const v=new T.Vector3(...a),w=new T.Vector3(...b),dir=w.clone().sub(v);const obj=mesh(p,new T.CylinderGeometry(r2,r,dir.length(),12),m);obj.position.copy(v.add(w).multiplyScalar(.5));obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return obj}
function stroke(p,pts,r,m){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y,z=0])=>new T.Vector3(x,y,z))),32,r,8,false),m)}
function plate(p,points,m,z=0){const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return mesh(p,new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelThickness:.018,bevelSize:.014,bevelSegments:1,steps:1}),m,0,0,z)}
function tassel(p,x,y){for(let n=0;n<9;n++){const a=n/8-.5;stroke(p,[[x,y,.08],[x+a*.05,y-.14,.1],[x+a*.23+.08,y-.44+(n%3)*.025,.1]],.012,silk)}}
function haft(p,start,end){rod(p,[0,start,0],[0,end,0],.048,wood);for(const y of [start+.04,start+.15,end-.10,end-.03])rod(p,[0,y,0],[0,y+.035,0],.062,brass)}
function grip(p,y,len){rod(p,[0,y,0],[0,y+len,0],.079,jade);for(let n=0;n<=8;n++){const h=y+n*len/8;rod(p,[0,h,0],[0,h+.018,0],.082,brass)}}
function fanTexture(){
 const c=document.createElement('canvas');c.width=1024;c.height=384;const g=c.getContext('2d');
 const grad=g.createLinearGradient(0,0,0,384);grad.addColorStop(0,'#a8bda3');grad.addColorStop(.35,'#627f6d');grad.addColorStop(1,'#254b45');g.fillStyle=grad;g.fillRect(0,0,1024,384);
 for(let layer=0;layer<4;layer++){g.fillStyle=['#728c7c','#59786c','#42675d','#31574e'][layer];g.beginPath();for(let x=0;x<=1024;x+=3){const y=127+layer*33+34*Math.sin(x/106+layer)+19*Math.cos(x/54+layer*2)+11*Math.sin(x/22);if(x)g.lineTo(x,y);else g.moveTo(x,y)}g.lineTo(1024,384);g.lineTo(0,384);g.fill()}
 for(let n=0;n<23;n++){const a=n<11?90:185,b=n<6?80:n<16?160:222;g.strokeStyle=n%4?'#e1c591':'#b38c52';g.lineWidth=2.3;g.beginPath();g.moveTo(-3,a+n*2);g.bezierCurveTo(420,a+n*2,540,b+n*2,1028,b+n*2);g.stroke()}
 g.fillStyle='#cbb78a';g.fillRect(0,9,1024,4);g.fillRect(0,372,1024,4);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
function fan(p){const count=24,panels=[],ribs=[];const face=new T.MeshStandardMaterial({map:fanTexture(),roughness:.7,side:T.DoubleSide});
 for(let i=0;i<=count;i++){const r=new T.Group();p.add(r);rod(r,[0,0,0],[0,2.22,0],i===0||i===count?.038:.013,brass);ribs.push(r);
 if(i===count)break;
 }
 for(let i=0;i<count;i++){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));geo.setAttribute('uv',new T.Float32BufferAttribute([i/count,0,(i+1)/count,0,(i+1)/count,1,i/count,1],2));geo.setIndex([0,1,2,0,2,3]);const panel=mesh(p,geo,face);panel.frustumCulled=false;panels.push(panel)}
 mesh(p,new T.SphereGeometry(.082,16,10),brass,0,0,.08);tassel(p,0,-.03);
 p.userData.spread=value=>{const span=.12+2.45*value;const at=i=>span*(i/count-.5);
 ribs.forEach((r,i)=>{r.rotation.z=-at(i);r.position.z=i*.002+.025});
 panels.forEach((m,i)=>{const attr=m.geometry.attributes.position;[[i,.67],[i+1,.67],[i+1,2.19],[i,2.19]].forEach(([j,r],k)=>attr.setXYZ(k,Math.sin(at(j))*r,Math.cos(at(j))*r,(j%2?.043:-.043)+j*.002));attr.needsUpdate=true;m.geometry.computeVertexNormals()})};p.userData.spread(.85)
}
export function weapon(i){
 const g=new T.Group();
 if(i===0||i===7){haft(g,-1.8,1.05);plate(g,[[0,1.89],[.13,1.32],[.065,1.08],[0,1.03],[-.09,1.12],[-.12,1.32]],steel);rod(g,[0,1,0],[0,1.27,0],.067,brass);tassel(g,0,1.14);
 if(i===7){plate(g,[[.03,.84],[.27,.96],[.39,1.25],[.33,1.57],[.53,1.39],[.56,1.13],[.44,.89],[.17,.72],[.03,.68]],brass)}g.rotation.z=-.98}
 if(i===1){const pts=[[-1.48,.65],[-1.42,.37],[-.98,-.06],[-.59,-.39],[0,-.46],[.59,-.39],[.98,-.06],[1.42,.37],[1.48,.65]];stroke(g,pts,.066,wood);stroke(g,pts.map(([x,y])=>[x,y+.035,.036]),.021,brass);rod(g,[-1.48,.65,0],[1.48,.65,0],.008,brass);rod(g,[-.3,-.46,0],[.3,-.46,0],.079,jade);g.rotation.z=.34}
 if(i===2||i===6){grip(g,-1.4,.63);mesh(g,new T.SphereGeometry(.107,12,8),brass,0,-1.44,0);tassel(g,0,-1.44);
 if(i===2){plate(g,[[-.12,-.7],[.12,-.7],[.083,1.23],[0,1.65],[-.083,1.23]],steel);plate(g,[[-.29,-.81],[0,-.66],[.29,-.81],[.24,-.61],[0,-.56],[-.24,-.61]],brass);rod(g,[0,-.58,.084],[0,1.45,.084],.011,brass)}
 else{plate(g,[[-.08,-.67],[.15,-.67],[.24,.36],[.34,.94],[.2,1.49],[.07,1.14],[-.02,.9],[-.12,-.1]],steel);box(g,0,-.67,0,.44,.08,.18,brass)}g.rotation.z=-.99}
 if(i===3){for(const s of [-1,1]){const part=new T.Group();g.add(part);part.position.x=s*.42;part.rotation.z=s*.21;stroke(part,[[0,-1.2],[0,.72],[.04,1.13],[.23,1.25],[.39,1.1],[.37,.86]],.046,steel);grip(part,-.98,.48);plate(part,[[.03,-1],[.27,-.8],[.29,-.36],[.08,-.23],[.18,-.49],[.18,-.75]],brass)}g.rotation.z=-.35}
 if(i===4){const pts=[];for(let j=0;j<44;j++){const t=j/43,a=t*7.2,r=.4+t*.68;pts.push([Math.cos(a)*r*1.35,Math.sin(a)*r*.86,.1*t])}for(let j=1;j<pts.length;j++){rod(g,pts[j-1],pts[j],.032,j%2?brass:steel);mesh(g,new T.SphereGeometry(.045,8,6),dark,...pts[j])}const b=pts.at(-1);rod(g,b,[b[0]+.62,b[1]-.26,.1],.07,jade)}
 if(i===5){fan(g);g.position.y=-.88}
 return g;
}
