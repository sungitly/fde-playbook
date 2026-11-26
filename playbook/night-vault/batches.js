import * as T from './vendor/three.module.js';

// Combine fixed fixtures which use the same material. Moving fan parts and raycast
// targets stay independent. Matrix transforms are baked once in world coordinates.
export function batchStatic(group){
 group.updateWorldMatrix(true,true);
 const buckets=new Map(),local=new T.Matrix4().copy(group.matrixWorld).invert();
 group.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent)return;
   const key=o.material.uuid+'|'+o.castShadow+'|'+o.receiveShadow;
   if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(o);
 });
 for(const nodes of buckets.values()){
   if(nodes.length<2)continue;
   const length=nodes.reduce((sum,o)=>sum+(o.geometry.index?.count||o.geometry.attributes.position.count),0);
   const pos=new Float32Array(3*length),normal=new Float32Array(3*length),uv=new Float32Array(2*length);
   const a=new T.Vector3(),n=new T.Vector3(),transform=new T.Matrix4(),normalTransform=new T.Matrix3();
   let offset=0;
   for(const o of nodes){
     const g=o.geometry,attrs=g.attributes,count=g.index?.count||attrs.position.count;
     transform.multiplyMatrices(local,o.matrixWorld);normalTransform.getNormalMatrix(transform);
     for(let k=0;k<count;k++,offset++){
       const j=g.index?g.index.getX(k):k;
       a.fromBufferAttribute(attrs.position,j).applyMatrix4(transform).toArray(pos,offset*3);
       if(attrs.normal)n.fromBufferAttribute(attrs.normal,j).applyNormalMatrix(normalTransform).toArray(normal,offset*3);
       if(attrs.uv){uv[offset*2]=attrs.uv.getX(j);uv[offset*2+1]=attrs.uv.getY(j)}
     }
     o.removeFromParent();
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(normal,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,nodes[0].material);mesh.castShadow=nodes[0].castShadow;mesh.receiveShadow=nodes[0].receiveShadow;group.add(mesh);
 }
}
