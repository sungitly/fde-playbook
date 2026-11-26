// Small storage furnishings share geometry and materials across the room.
import * as T from './vendor/three.module.js';
export function dressVault(scene,models,wood,brass,cloth,ebony){
 const geo=new T.BoxGeometry(1,1,1),root=new T.Group();scene.add(root);
 const linen=new T.MeshStandardMaterial({color:0x8d795b,roughness:1});
 const cord=new T.MeshStandardMaterial({color:0x867051,roughness:.94});
 function block(parent,mat,x,y,z,w,h,d){const m=new T.Mesh(geo,mat);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
 function round(parent,mat,x,y,z,r,top,h,n=18){const m=new T.Mesh(new T.CylinderGeometry(top,r,h,n),mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
 function place(x,y,z,angle=0){const group=new T.Group();root.add(group);group.position.set(x,y,z);group.rotation.y=angle;return group}
 function chest(x,y,z,w,angle){
  const g=place(x,y,z,angle),h=w*.37,d=w*.52;
  block(g,wood,0,h*.5,0,w,h,d);block(g,wood,0,h+.026,0,w+.04,.065,d+.04);
  for(const sign of [-1,1]){const u=sign*w*.32;block(g,ebony,u,.5*h,d*.51,.053,h,.018);block(g,ebony,u,h+.065,0,.053,.014,d);block(g,brass,sign*w*.465,.05,d*.51,w*.075,.075,.019);block(g,brass,sign*w*.465,h,d*.51,w*.075,.07,.019)}
  block(g,brass,0,h*.80,d*.52,.09,.15,.032);return g
 }
 const c1=chest(-4.55,-1.79,-.15,1.28,.26);chest(-4.50,-1.22,-.17,.99,.18);chest(4.72,-1.8,1.49,1.36,-.24);
 function spool(x,y,z,r,len,m,rotation=0){const g=place(x,y,z,rotation);const obj=round(g,m,0,0,0,r,r,len);obj.rotation.z=Math.PI/2;for(const s of [-1,1]){const b=round(g,cord,s*len*.34,0,0,r+.008,r+.008,.025);b.rotation.z=Math.PI/2} }
 spool(-4.52,-.71,-.12,.09,.87,linen,.24);spool(-4.49,-.70,-.3,.10,.94,cloth,.2);
 spool(4.72,-1.14,1.42,.085,1.03,cloth,-.2);spool(4.7,-1.14,1.64,.087,1.02,linen,-.24);
 // Coiled hemp against the western storage chests.
 const knots=[];for(let j=0;j<=135;j++){const a=j*.28,r=.14+.004*j;knots.push(new T.Vector3(Math.cos(a)*r,.023+Math.sin(a)*.012,Math.sin(a)*r*.73))}
 const rope=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(knots),180,.027,6,false),cord);rope.position.set(-4.85,-1.77,.98);root.add(rope);
 // Upright storage jars and rolled matting fill the ends of the aisles.
 for(const [x,z,h,r] of [[5.23,-.65,1.23,.21],[-5.21,-2.75,.87,.23],[-5.64,-2.49,.67,.19]]){
  const g=place(x,-1.79,z);round(g,wood,0,h*.5,0,r*.8,r,h,14);for(const u of [.08,.81,.93])round(g,ebony,0,h*u,0,r*.98,r*.99,.04);
  for(let i=0;i<7;i++){const theta=i*2.4;const roll=round(g,i%3?linen:cloth,Math.cos(theta)*r*.54,h*.86+(i%3)*.08,Math.sin(theta)*r*.54,.032,.031,h*.64);roll.rotation.z=Math.cos(theta)*.14}
 }
 // Flat lacquered scabbards sit under the unsheathed display blades.
 const rack=place(-2.77,-1.04,-2.38,.02);
 for(let n=0;n<3;n++){const y=n*.048,z=-.05*n;
  const sheath=block(rack,ebony,0,y,z,1.95,.052,.075);sheath.rotation.z=.022;
  for(const s of [-.84,-.38,.83])block(rack,brass,s,y+.018*s,z,.045,.059,.085)
 }
 // Two spare bows on the rear wall create a visibly occupied hanging rack.
 for(const [x,sz] of [[-5.54,.78],[-4.06,.85]]){const o=models[1].clone();o.position.set(x,.30,-3.94);o.rotation.set(0,.14,.07);o.scale.setScalar(sz);root.add(o);block(root,brass,x,.98,-4.05,.08,.08,.45)}
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const g=shadowCanvas.getContext('2d'),gr=g.createRadialGradient(64,64,14,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.72)');gr.addColorStop(.65,'rgba(0,0,0,.43)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
 const soft=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,opacity:.8});
 for(const [x,z,w,d] of [[3.30,1.39,3.8,2],[-3.73,.27,3.3,2.4],[-2.8,-2.7,4.5,1.9],[2.85,-2.1,3.8,1.7],[-4.52,-.15,2,1.3],[4.72,1.49,2.2,1.45]]){
  const m=new T.Mesh(new T.PlaneGeometry(w,d),soft);m.rotation.x=-Math.PI/2;m.position.set(x,-1.791,z);m.renderOrder=1;root.add(m)
 }
 return root;
}
