import * as T from './vendor/three.module.js';

// Decorative gallery miniatures. All display dimensions are in scene units.
const paint=(color,metalness=0,roughness=.58)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
const bronze=paint(0xae773f,.57,.38),gilt=paint(0xf3c37b,.51,.31),shadowGold=paint(0x62452d,.46,.48);
const silver=paint(0xb8c7c4,.52,.32),silverEdge=paint(0xe3ece6,.47,.23),blued=paint(0x748995,.52,.38);
const ebony=paint(0x292621,.18,.37),silk=paint(0x83342b,.07,.74),silkLight=paint(0xb6573f,.05,.66);
const jade=paint(0x365e52,.31,.37),deepJade=paint(0x243f38,.30,.37),bamboo=paint(0xb39561,.14,.58),wood=paint(0x66402a,.14,.48);
const vec=p=>new T.Vector3(p[0],p[1],p[2]||0);
function object(p,geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m}
function stick(p,a,b,r0,r1,m,sides=10){const start=vec(a),end=vec(b),delta=end.clone().sub(start);
 const s=object(p,new T.CylinderGeometry(r1,r0,delta.length(),sides),m);s.position.copy(start).lerp(end,.5);s.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return s}
function tube(p,pts,r,mat,segments=28,sides=5){return object(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(vec)),Math.max(6,Math.round(segments*(r<.013?.74:.90))),r,sides,false),mat)}
function orb(p,x,y,z,r,mat,sx=1,sy=1,sz=1){const m=object(p,new T.SphereGeometry(r,r<.05?7:10,r<.05?4:6),mat,x,y,z);m.scale.set(sx,sy,sz);return m}
function contour(p,xy,mat,depth=.04,z=-.018,b=.009){const shape=new T.Shape();xy.forEach(([x,y],n)=>n?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
 return object(p,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!b,bevelSize:b,bevelThickness:b,bevelSegments:1,steps:1}),mat,0,0,z)}
function symmetric(left){return [...left,...left.slice(1,-1).reverse().map(([x,y])=>[-x,y])]}
function band(p,y,r,h,mat,z=0){stick(p,[0,y-h/2,z],[0,y+h/2,z],r,r,mat,18)}
function crossHatch(p,y0,y1,r,turns,color){for(const direction of [-1,1]){const points=[];
 for(let n=0;n<=turns*12;n++){const t=n/(turns*12),a=direction*t*turns*Math.PI*2;points.push([Math.sin(a)*r,y0+(y1-y0)*t,Math.cos(a)*r])}tube(p,points,.0048,color,turns*14,4)}}
function grip(p,start,end){stick(p,[0,start,0],[0,end,0],.054,.049,deepJade,16);crossHatch(p,start+.012,end-.012,.052,6,bamboo);band(p,start,.065,.038,bronze);band(p,end,.061,.032,gilt)}
function tassel(p,x,y,z=.018,scale=1){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);p.add(g);
 tube(g,[[0,0,0],[.022,-.025,0],[.035,-.078,0],[.009,-.112,.02]],.014,silkLight);
 orb(g,.01,-.12,.017,.033,bronze,1,1.3,1);for(let j=0;j<28;j++){const a=j*2.39996,d=.018+((j%5)/4)*.05;const t=(j%7)*.005;
 tube(g,[[.009,-.14,.015],[.027+d*Math.cos(a)*.5,-.23,.014+d*Math.sin(a)*.5],[.12+d*Math.cos(a),-.34-t,.02+d*Math.sin(a)],[.143+d*Math.cos(a)*1.3,-.365-t*1.7,.025+d*Math.sin(a)]],.0068,j%6?silk:silkLight,9,4)}}
function ridge(p,levels){
 // Each transverse section has a central ridge and two different reflective facets.
 const arrays=[[],[]];
 for(let j=1;j<levels.length;j++){for(const face of [-1,1]){for(let side=0;side<2;side++){
  const [a,b]=[levels[j-1],levels[j]],edge=i=>[side?i[1]:i[0],i[2],0],crest=i=>[i[3]??(i[0]+i[1])/2,i[2],face*(i[4]??.045)];
  const A=edge(a),B=crest(a),C=crest(b),D=edge(b);arrays[side].push(...A,...B,...C,...A,...C,...D)
 }}}
 arrays.forEach((a,i)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.computeVertexNormals();object(p,geo,i?silverEdge:blued)})
}
function scroll(p,x,y,s=1,z=.061){for(const side of [-1,1]){
 const pts=[[0,-.039],[.044,-.008],[.075,-.014],[.085,.006],[.078,.022],[.059,.019],[.057,.004],[.08,-.001],[.112,.02]].map(([a,b])=>[x+side*a*s,y+b*s,z]);tube(p,pts,.0042*s,gilt,19)}}
function spear(p,halberd){
 stick(p,[0,-1.54,0],[0,.92,0],.039,.034,wood);
 for(let i=0;i<5;i++){const y=-1.46+i*.49;band(p,y,.045,.017,bronze);band(p,y+.024,.043,.007,shadowGold)}
 stick(p,[0,-1.58,0],[0,-1.50,0],.021,.049,bronze);
 crossHatch(p,-.69,-.27,.04,7,shadowGold);
 stick(p,[0,.80,0],[0,1.07,0],.061,.043,bronze);for(const y of [.80,.84,.995,1.044])band(p,y,.062,.017,gilt);
 ridge(p,[[-.042,.042,1.04,0,.042],[-.093,.095,1.13,0,.055],[-.091,.073,1.24,.003,.058],[-.048,.053,1.42,.013,.035],[.012,.012,1.63,.012,.002]]);
 if(halberd){contour(p,[[.03,.96],[.22,1.01],[.34,1.21],[.39,1.42],[.358,1.57],[.45,1.43],[.48,1.23],[.42,1.05],[.24,.84],[.04,.78]],silver,.053,-.028);tube(p,[[.06,.86,.045],[.24,.945,.046],[.374,1.112,.045],[.419,1.32,.03]],.013,gilt);tube(p,[[.01,1.06,.045],[.13,1.13,.045],[.22,1.19,.045],[.351,1.25,.035]],.017,bronze);
 contour(p,[[-.01,.88],[-.18,1.05],[-.29,1.15],[-.22,.956],[-.04,.82]],bronze,.04,-.012)}
 // A broad red silk collar separates the spear from the crescent-headed halberd at room scale.
 for(let j=0;j<(halberd?9:36);j++){const a=j*2.4,t=(j%9)/8,r=.06+.13*t;const bias=halberd?.09:-.07;
 tube(p,[[.045*Math.cos(a),.9,.045*Math.sin(a)],[.063*Math.cos(a),.82,.065*Math.sin(a)],[r*Math.cos(a)+bias*.65,.67+.03*t,r*Math.sin(a)],[r*1.1*Math.cos(a)+bias-.018,.53-.08*t,r*.96*Math.sin(a)]],halberd?.007:.012,j%6?silk:silkLight,12,5)}
 band(p,.91,.067,.036,gilt)
}
function sword(p,dao){const lo=-1.03;grip(p,lo+.135,lo+.55);
 if(!dao){contour(p,symmetric([[0,lo+.17],[-.082,lo+.11],[-.098,lo+.055],[-.048,lo+.006],[0,lo-.008]]),bronze);orb(p,0,lo+.079,.05,.031,jade,1,1,.44);
 ridge(p,[[-.083,.083,-.47,0,.043],[-.083,.083,-.26,0,.046],[-.064,.064,.76,0,.042],[-.048,.048,.91,0,.031],[0,0,1.095,0,0]]);
 contour(p,symmetric([[0,-.39],[-.087,-.415],[-.126,-.457],[-.206,-.478],[-.215,-.529],[-.137,-.51],[-.102,-.524],[-.058,-.497],[0,-.515]]),bronze,.07,-.035,.014);scroll(p,0,-.458,.98,.065);orb(p,0,-.457,.066,.024,jade,1,1,.45);for(const side of [-1,1]){tube(p,[[side*.06,-.37,.026],[side*.046,-.32,.031],[side*.031,-.31,.035],[side*.035,-.35,.034]],.005,gilt)}
 }else{orb(p,0,lo+.095,0,.079,bronze,1.13,.72,.85);const guard=orb(p,0,-.465,0,.121,bronze,1.51,.3,1);guard.rotation.z=-.10;
 ridge(p,[[-.062,.083,-.45,-.035,.051],[-.073,.110,-.07,-.044,.053],[-.061,.144,.38,-.033,.055],[-.01,.193,.71,.022,.043],[.047,.205,.86,.07,.033],[.195,.195,1.04,.195,.003]]);
 tube(p,[[-.037,-.373,.054],[-.043,-.01,.055],[-.027,.377,.057],[.021,.69,.048],[.079,.85,.036]],.0072,gilt);scroll(p,.008,-.313,.40,.055)}
 tassel(p,0,lo+.073,-.042,.68)
}
function bow(p){
 const arm=(sign)=>[[.03,0],[.016,.16],[-.035,.30],[-.163,.47],[-.226,.60],[-.33,.73],[-.40,.83],[-.44,.9],[-.425,1.0]].map(([x,y])=>[x,y*sign,0]);
 for(const sign of [-1,1]){const pts=arm(sign);
 const radii=[.067,.060,.07,.079,.068,.05,.034,.028,.019];
 const geo=new T.BufferGeometry(),pos=[],uv=[];const sections=52,curve=new T.CatmullRomCurve3(pts.map(vec));
 const vertex=(j,k)=>{const t=j/sections,point=curve.getPoint(t),tangent=curve.getTangent(t),a=k*2*Math.PI/10,s=t*(radii.length-1),q=Math.min(Math.floor(s),radii.length-2),r=T.MathUtils.lerp(radii[q],radii[q+1],s-q);
 return [point.x+r*Math.cos(a)*(-tangent.y)*.58,point.y+r*Math.cos(a)*tangent.x*.58,Math.sin(a)*r]};
 for(let j=0;j<sections;j++){for(let k=0;k<10;k++){const A=vertex(j,k),B=vertex(j+1,k),C=vertex(j+1,k+1),D=vertex(j,k+1);pos.push(...A,...B,...C,...A,...C,...D)}}geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();object(p,geo,wood);
 tube(p,pts.map(([x,y])=>[x+.025,y,.009]),.015,bamboo,48);tube(p,pts.map(([x,y])=>[x-.015,y,.044]),.008,bronze,46);
 for(const idx of [2,4,6,7]){const [x,y]=pts[idx];for(let k=-1;k<=1;k++)stick(p,[x,y+k*.012-.003,0],[x,y+k*.012+.003,0],radii[idx]*1.03,radii[idx]*1.03,idx===7?gilt:ebony)}
 }
 grip(p,-.19,.19); // Strung silhouette with a perceptible distance from the grip.
 stick(p,[-.425,-1,0],[-.425,1,0],.007,.007,bamboo);
 // The recurved limbs are tipped towards the string.
 for(const sign of [-1,1])tube(p,[[-.425,sign,0],[-.436,.995*sign,0],[-.45,.983*sign,0],[-.449,.962*sign,0]],.016,ebony,12)
}
function hooks(p){for(const s of [-1,1]){const g=new T.Group();p.add(g);g.position.set(s*.25,-.01,s*.034);g.rotation.z=-s*.07;grip(g,-.77,-.44);
 tube(g,[[0,-.45,0],[.018,-.12,0],[.013,.45,0],[.01,.76,0],[s*.062,.89,0],[s*.164,.923,0],[s*.23,.846,0],[s*.219,.73,0],[s*.172,.662,0]],.025,silverEdge,55,6);
 contour(g,[[s*.033,-.755],[s*.159,-.675],[s*.205,-.525],[s*.178,-.37],[s*.075,-.286],[s*.12,-.444],[s*.127,-.552],[s*.105,-.626]],silver,.04,-.015);
 for(const h of [-.71,-.395])stick(g,[0,h,0],[s*.145,h+.052,0],.014,.024,bronze);
 contour(g,[[0,-.77],[s*.06,-.843],[s*.032,-.935],[0,-.99],[-s*.028,-.881]],blued);orb(g,0,-.77,0,.041,bronze)}}
function whip(p){const curve=new T.CatmullRomCurve3(Array.from({length:80},(_,n)=>{const t=n/79,a=t*Math.PI*2.72+.52,r=.08+.7*t;return new T.Vector3(Math.cos(a)*r*1.14,Math.sin(a)*r*.90-.04,.052*Math.sin(a*1.5)+.085*(1-t))}));
 const pts=curve.getSpacedPoints(54);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],r=.012+.026*(1-i/pts.length);
 stick(p,a.toArray(),b.toArray(),r,r*.88,i%5===0?gilt:i%2?bronze:blued,8);
 orb(p,b.x,b.y,b.z,r*1.13,ebony)}
 const a=pts[0];tube(p,[a.toArray(),[.08,-.12,.16],[.125,-.23,.23]],.026,bronze);const g=new T.Group();p.add(g);g.position.set(.125,-.23,.23);g.rotation.z=.98;grip(g,-.49,0);tassel(g,0,-.5,0,.47);
 const tip=pts.at(-1);orb(p,tip.x,tip.y,tip.z,.044,gilt,1.3,.75,1)
}
let fanPaint;
function makeFanSilk(){
 if(fanPaint)return fanPaint;
 const c=document.createElement('canvas');c.width=1152;c.height=384;const g=c.getContext('2d'),W=c.width,H=c.height;
 const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#4d7067');sky.addColorStop(.39,'#8c9b7c');sky.addColorStop(1,'#344f4c');g.fillStyle=sky;g.fillRect(0,0,W,H);
 g.fillStyle='#e1c99a';g.beginPath();g.arc(280,77,34,0,Math.PI*2);g.fill();
 const ridge=(x,i)=>131+i*39+48*Math.sin(x/82+i*.8)+21*Math.sin(x/34+i)+8*Math.cos(x/13+1.4*i)+3*Math.sin(x/5.6);
 for(let i=0;i<5;i++){g.fillStyle=['#7f9787','#697f75','#526e64','#415f56','#314e47'][i];g.beginPath();for(let x=0;x<=W;x+=2){const y=ridge(x,i);if(x)g.lineTo(x,y);else g.moveTo(x,y)}g.lineTo(W,H);g.lineTo(0,H);g.fill();
 g.strokeStyle=['#a2ae91','#95a889','#7c9280','#738877','#60786a'][i];g.lineWidth=1.2;
 for(let x=0;x<W;x+=7){const y=ridge(x,i),len=6+20*(1+Math.sin(x*.17+i));g.beginPath();g.moveTo(x,y+2);g.quadraticCurveTo(x-6,y+len*.6,x-11,y+len);g.stroke()}}
 // Gold branching waterways join across the folds when the fan opens.
 for(let i=0;i<18;i++){const a=162+i*2.45,b=i<7?188+i*2.45:i<12?224+i*2.45:106+i*2.45;g.beginPath();g.moveTo(0,a);g.bezierCurveTo(298,a-42,365,a+41,540,a+42);g.bezierCurveTo(820,a+48,855,b-38,W,b);g.strokeStyle=i%3?'#e2c491':'#ead5a7';g.lineWidth=1.65;g.stroke()}
 g.fillStyle='#e3c389';g.fillRect(0,5,W,4);g.fillRect(0,15,W,1);g.fillRect(0,H-11,W,3);
 for(let x=0;x<W;x+=18){g.fillRect(x,10,1,3);g.fillRect(x,H-7,1,3)}
 g.fillStyle='#9d4d34';g.fillRect(913,64,26,27);g.strokeStyle='#d3b078';g.lineWidth=2;g.strokeRect(916,67,20,21);g.beginPath();g.moveTo(920,72);g.lineTo(933,72);g.lineTo(933,76);g.lineTo(920,76);g.lineTo(920,83);g.lineTo(932,83);g.stroke();
 let seed=23;for(let i=0;i<12500;i++){seed=16807*seed%2147483647;const x=seed%W;seed=16807*seed%2147483647;const y=seed%H;g.fillStyle=i%2?'rgba(22,31,26,.085)':'rgba(243,219,163,.10)';g.fillRect(x,y,2,1)}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 fanPaint=new T.MeshStandardMaterial({map:tex,roughness:.77,metalness:.09,side:T.DoubleSide});return fanPaint;
}
function fan(p){
 const folds=26,radius=1.125,inner=.36;
 const pivot=new T.Group();pivot.position.y=-.59;p.add(pivot);
 const geometry=new T.BufferGeometry();
 const positions=new T.BufferAttribute(new Float32Array(folds*18),3).setUsage(T.DynamicDrawUsage);
 const uv=[];
 for(let i=0;i<folds;i++){const a=i/folds,b=(i+1)/folds;uv.push(a,0,b,0,b,1,a,0,b,1,a,1)}
 geometry.setAttribute('position',positions);
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const bound=new T.Sphere(new T.Vector3(),1.22);
 geometry.boundingSphere=bound.clone();
 object(pivot,geometry,makeFanSilk());

 // Both carved outer guards share their silhouette, brass inlay and bronze rivets.
 const guard=new T.Group();
 contour(guard,symmetric([[0,-.058],[-.027,-.035],[-.021,.29],[-.016,.78],[-.019,1.10],[-.012,1.137],[0,1.14]]),ebony,.025,-.007,.005);
 tube(guard,[[0,.07,.026],[.003,.39,.027],[0,.8,.027],[0,1.114,.027]],.0063,gilt);
 for(let j=0;j<4;j++)orb(guard,0,.30+j*.22,.030,.011,bronze,1,1,.38);
 batch(guard);
 const groups=[];
 function instances(geo,mat,indices){
   const m=new T.InstancedMesh(geo,mat,indices.length);
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.boundingSphere=bound.clone();
   pivot.add(m);groups.push({m,indices});
 }
 for(const child of guard.children)instances(child.geometry,child.material,[0,folds]);
 const rib=new T.CylinderGeometry(.0044,.009,radius-.009,6);
 rib.translate(0,(radius+.009)*.5,0);
 const odd=[],even=[];for(let i=1;i<folds;i++)(i%2?odd:even).push(i);
 instances(rib,bronze,odd);instances(rib,bamboo,even);

 const fittings=new T.Group();pivot.add(fittings);
 orb(fittings,0,.018,.105,.044,gilt,1,1,.36);
 orb(fittings,0,.018,.122,.022,jade,1,1,.39);
 tassel(fittings,-.007,-.015,-.01,.65);batch(fittings);
 const matrix=new T.Matrix4();
 const sin=new Float32Array(folds+1),cos=new Float32Array(folds+1),depth=new Float32Array(folds+1);
 let previous=-1;
 p.userData.spread=v=>{
   const value=T.MathUtils.clamp(v,0,1);
   if(Math.abs(value-previous)<.0004)return;
   previous=value;const span=.18+value*2.37;
   for(let i=0;i<=folds;i++){
     const angle=(i/folds-.5)*span;sin[i]=Math.sin(angle);cos[i]=Math.cos(angle);
     depth[i]=(i%2===0?.014:-.014)+.028*i/folds;
   }
   let next=0;
   function vertex(i,r){positions.setXYZ(next++,sin[i]*r,cos[i]*r,depth[i]*r/radius)}
   for(let i=0;i<folds;i++){
     vertex(i,inner);vertex(i+1,inner);vertex(i+1,radius);
     vertex(i,inner);vertex(i+1,radius);vertex(i,radius);
   }
   positions.needsUpdate=true;geometry.computeVertexNormals();
   for(const {m,indices} of groups){
     for(let slot=0;slot<indices.length;slot++){
       const i=indices[slot];
       matrix.set(cos[i],sin[i],0,0, -sin[i],cos[i],0,0, 0,0,1,depth[i]+.005, 0,0,0,1);
       m.setMatrixAt(slot,matrix);
     }
     m.instanceMatrix.needsUpdate=true;
   }
 };
 p.userData.spread(.84);
}
// Merge common materials on each static object so fine filigree does not add a draw per thread.
function batch(group){group.updateMatrixWorld(true);const inverse=group.matrixWorld.clone().invert(),sets=new Map();
 group.traverse(node=>{if(!node.isMesh||Array.isArray(node.material))return;const g=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone();
 g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,node.matrixWorld));if(!g.attributes.normal)g.computeVertexNormals();
 let a=sets.get(node.material);if(!a){a={p:[],n:[],uv:[]};sets.set(node.material,a)}
 const v=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<v.count;i++){a.p.push(v.getX(i),v.getY(i),v.getZ(i));a.n.push(n.getX(i),n.getY(i),n.getZ(i));a.uv.push(uv?uv.getX(i):0,uv?uv.getY(i):0)}
 g.dispose();node.geometry.dispose()});
 group.clear();
 for(const [mat,a] of sets){const geo=new T.BufferGeometry();for(const [name,v,size] of [['position',a.p,3],['normal',a.n,3],['uv',a.uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(v,size));geo.computeBoundingSphere();object(group,geo,mat)}
}
export function createArtifact(i){const g=new T.Group();
 const builders=[p=>spear(p,false),bow,p=>sword(p,false),hooks,whip,fan,p=>sword(p,true),p=>spear(p,true)];if(!builders[i])throw new RangeError('Unknown artefact');
 builders[i](g);if(i!==5)batch(g);g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=false}});g.name=['枪','弓','剑','双钩','软鞭','铁扇','刀','戟'][i];return g;
}
