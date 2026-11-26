import * as T from './vendor/three.module.js';
import { batchStatic } from './batches.js';
import { addMoonlight, addAisle } from './dressing.js';
import { addPatina } from './patina.js';
import { dressRanks } from './racks.js';
import { RoomEnvironment } from './room.js';
import { dressVault } from './stores.js';
import { buildRoom } from './architecture.js';
import { createArtifact } from './artifacts.js';

// The eight records occupy fixed places in the room. Camera positions follow the mounts.
import { addProjection } from './projection.js';
import { installDistantArt } from './impostors.js';
import { home,sites } from './coordinates.js';
const rankSet=new Set([0,2,3,5,6]);
export async function buildScene(renderer) {
 const scene=new T.Scene();scene.background=new T.Color(0x141718);scene.fog=new T.FogExp2(0x141818,.041);
 const env=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer),reflection=pm.fromScene(env,.09);env.dispose();pm.dispose();
 const hall=buildRoom(scene);
 const hemi=new T.HemisphereLight(0x99b5cd,0x594131,.38);scene.add(hemi);
 const moon=new T.SpotLight(0xa2c9ff,134,22,.64,.48,2);moon.position.set(-.67,2.14,-6.73);moon.target.position.set(.74,-1.79,1.24);scene.add(moon,moon.target);
 moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);moon.shadow.bias=-.0003;moon.shadow.normalBias=.025;
 const key=new T.SpotLight(0xffbd80,92,17,.89,.7,2);key.position.set(3.55,2.66,1.07);key.target.position.set(1,-.4,-1.9);scene.add(key,key.target);
 const fill=new T.DirectionalLight(0xe1bf99,.55);fill.position.set(-2,4,5);scene.add(fill);
 const furniture=new T.Group();scene.add(furniture);let woodMaterial;hall.traverse(o=>{if(!woodMaterial&&o.material?.map&&o.isInstancedMesh)woodMaterial=o.material});const lacquer=woodMaterial||new T.MeshStandardMaterial({color:0x583c26}),brass=new T.MeshStandardMaterial({color:0xab8044,metalness:.55,roughness:.48,envMap:reflection.texture,envMapIntensity:.52}),red=new T.MeshStandardMaterial({color:0x512c23,roughness:.91}),ebony=new T.MeshStandardMaterial({color:0x2e251c,roughness:.62});
 const boxGeo=new T.BoxGeometry(1,1,1);
 function box(x,y,z,w,h,d,m=lacquer,rz=0){const o=new T.Mesh(boxGeo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=rz;o.castShadow=true;o.receiveShadow=true;furniture.add(o);return o}

 function table(x,z,w,d,h){const y=-1.8+h;box(x,y,z,w,.14,d);box(x,y-.14,z,w-.11,.17,d-.13,ebony);for(const s of [-1,1])for(const t of [-1,1]){box(x+s*(w/2-.14),y-h*.5,z+t*(d/2-.11),.13,h,.13);box(x+s*(w/2-.14),y-.22,z+t*(d/2-.11),.20,.20,.2);box(x+s*(w/2-.14),y-h+.12,z+t*(d/2-.11),.14,.12,.14,brass)}for(const s of [-1,1])box(x,y-h*.74,z+s*(d/2-.11),w-.20,.085,.08);return y+.07}
 // Blades rest sideways on raised forked supports.
 table(-2.75,-2.73,3.25,.88,.63);for(const x of [-3.44,-2.08]){box(x,-.6,-2.62,.13,1.3,.22);for(const y of [-.81,-.22]){box(x,y,-2.47,.13,.1,.38);box(x,y+.048,-2.28,.12,.18,.085,brass)}}
 // Hanging hooks, a padded work surface for the coiled whip, and a carved fan stand.
 for(const x of [-4.72,-3.96,-3.34]){box(x,.65,-3.98,.12,1.66,.16);for(const y of [.59,1.18])box(x,y,-3.68,.08,.08,.69,brass)}
 table(-3.74,.27,2.04,1.38,.84);box(-3.75,-.868,.26,1.69,.02,1.14,red);
 table(3.32,1.36,2.29,1.13,1.02);box(3.31,-.69,1.38,1.65,.08,.61,ebony);for(const s of [-1,1])box(3.31+s*.46,-.51,1.28,.07,.32,.1,brass,s*.25);
 const artworks=sites.map((site,i)=>{const obj=createArtifact(i);if(i===5)obj.scale.setScalar(.73);if(i===4)obj.scale.setScalar(.84);obj.position.set(...site.p);obj.rotation.set(...site.r);obj.traverse(m=>{if(m.isMesh){m.userData.artifact=i;if(m.material.isMeshStandardMaterial){m.material.envMap=reflection.texture;m.material.envMapIntensity=.42}}});scene.add(obj);return obj});
 // Each illuminated tablet belongs to a physical storage location.
 const seals=sites.map((site,i)=>{const mat=new T.MeshBasicMaterial({color:0xffcc68,transparent:true,opacity:.88});const o=new T.Mesh(new T.RingGeometry(.047,.074,32),mat);o.position.set(...site.p);o.position.y+=i===4?.3:i===2||i===6?.17:.45;o.position.z+=.22;scene.add(o);return o});
 const dustGeom=new T.BufferGeometry(),positions=new Float32Array(110*3);let seed=0x742c;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<positions.length;i+=3){positions[i]=(rnd()-.5)*11;positions[i+1]=rnd()*4.7-1.3;positions[i+2]=rnd()*7-4}
 dustGeom.setAttribute('position',new T.BufferAttribute(positions,3));const dust=new T.Points(dustGeom,new T.PointsMaterial({size:.013,color:0xd6b080,opacity:.3,transparent:true,depthWrite:false}));scene.add(dust);
 const stores=dressVault(scene,artworks,lacquer,brass,red,ebony);
 batchStatic(stores);batchStatic(furniture);
 const racks=dressRanks(scene,artworks,lacquer,brass,ebony);racks.rotation.y=-.42;const pivot=new T.Vector3(2.75,0,-1.875);racks.position.copy(pivot).sub(pivot.clone().applyQuaternion(racks.quaternion));
 addPatina(scene,hall);addMoonlight(scene);const finish=await addProjection(scene,home);
 if(!finish)await addAisle(scene);
 artworks[5].traverse(m=>{m.castShadow=false});
 const pickTargets=artworks.flatMap(artifact=>artifact.children);
 let focus=()=>{};
 try{focus=await installDistantArt(scene,artworks,home)}catch(error){console.warn('远景纹理加载失败',error)}
 return {scene,artworks,focus,fanModel:artworks[5],pickTargets, fan:artworks[5].userData.spread, rank(active){seals.forEach((o,i)=>o.visible=active&&rankSet.has(i))}};
}
