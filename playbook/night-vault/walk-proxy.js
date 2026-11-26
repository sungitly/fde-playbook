// Lightweight moving-camera room. Each surface sample has a real location in
// the room, reconstructed from an orthogonal-depth capture at a known anchor.
import { cubeFaces } from './coordinates.js';

const sideSubdivisions = 96;
const farDepth = 32;
const yieldTask = () => new Promise(resolve => setTimeout(resolve, 0));

function assetURL(directory, filename) {
  const base = new URL(String(directory).replace(/\/?$/, '/'), import.meta.url);
  return new URL(filename, base).href;
}

async function loadImage(url) {
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  await image.decode();
  return image;
}

function packedDepth(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  ctx.drawImage(image, 0, 0);
  const {data} = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const w = canvas.width, h = canvas.height;
  // Read original pairs of bytes, without browser filtering between pixels.
  return (u, v) => {
    const x = Math.min(w-1, Math.max(0, Math.floor(u*w)));
    const y = Math.min(h-1, Math.max(0, Math.floor(v*h)));
    const i = (y*w + x)*4;
    return (data[i]*256 + data[i+1])*(farDepth/65535);
  };
}

function collector() {
  return {positions:[], source:[], indices:[]};
}
function toGeometry(T, data) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));
  geometry.setAttribute('anchorUVQ',new T.Float32BufferAttribute(data.source,4));
  geometry.setIndex(data.indices);
  geometry.computeBoundingSphere();
  return geometry;
}

// A tilted floor is a plane in inverse depth. This test keeps it as a pair of
// large triangles, while splitting a stand, a pole silhouette or a window edge.
function meshFace(store, sky, face, faceIndex, sample) {
  const N = face.name === 'hall' ? 128 : sideSubdivisions, stride = N + 1;
  const depth = new Float32Array(stride*stride), map = new Int32Array(stride*stride).fill(-1);
  for(let y=0;y<=N;y++)for(let x=0;x<=N;x++) depth[y*stride+x]=sample(x/N,y/N);
  const good = z => z > .04 && z < 31.98;
  const [dx,dy,dz] = face.dir, [ux,uy,uz] = face.up;
  const rx=dy*uz-dz*uy,ry=dz*ux-dx*uz,rz=dx*uy-dy*ux;
  function vertex(target,x,y,d) {
    const u=x/N,v=y/N,s=d*(2*u-1),t=d*(1-2*v);
    const index=target.positions.length/3;
    target.positions.push(dx*d+rx*s+ux*t,dy*d+ry*s+uy*t,dz*d+rz*s+uz*t);
    // Projective texturing retains the capture's perspective when the facet
    // spans a large depth range, e.g. a long floor tile at a grazing angle.
    target.source.push(u*d,v*d,d,faceIndex);
    return index;
  }
  const qa=vertex(sky,0,0,16),qb=vertex(sky,N,0,16),qc=vertex(sky,N,N,16),qd=vertex(sky,0,N,16);
  sky.indices.push(qa,qb,qc,qa,qc,qd);
  const index=(x,y)=>{
    const key=y*stride+x;
    if(map[key]<0)map[key]=vertex(store,x,y,depth[key]);
    return map[key];
  };
  const z=(x,y)=>depth[y*stride+x];
  function connected(x0,y0,x1,y1) {
    const a=z(x0,y0),b=z(x1,y1);
    if(!good(a)||!good(b))return false;
    if(Math.abs(a-b)<.045+.045*Math.min(a,b))return true;
    const m=sample((x0+x1)/(2*N),(y0+y1)/(2*N));
    // A smooth oblique surface can legitimately span a large distance.
    return Math.abs(m-2*a*b/(a+b)) < .025+.025*m;
  }
  function tri(a,b,c){
    const d=store.indices;
    d.push(index(a[0],a[1]),index(b[0],b[1]),index(c[0],c[1]));
  }
  function cell(x,y,size) {
    const l=x+size,b=y+size,half=size/2,cx=x+half,cy=y+half;
    const a=z(x,y),c=z(l,y),d=z(x,b),e=z(l,b);
    if(size===1) {
      const diagonal=connected(x,y,l,b);
      if(diagonal && connected(x,y,l,y) && connected(l,y,l,b))tri([x,y],[l,y],[l,b]);
      if(diagonal && connected(x,y,x,b) && connected(x,b,l,b))tri([x,y],[l,b],[x,b]);
      if(!diagonal && connected(l,y,x,b)){
        if(connected(x,y,l,y)&&connected(x,y,x,b))tri([x,y],[l,y],[x,b]);
        if(connected(l,b,l,y)&&connected(l,b,x,b))tri([l,y],[l,b],[x,b]);
      }
      return;
    }
    if(size<=8){
      const probes=[[cx,y,.5,0],[cx,b,.5,1],[x,cy,0,.5],[l,cy,1,.5],[cx,cy,.5,.5]];
      if(!good(a)&&!good(c)&&!good(d)&&!good(e)&&probes.every(([X,Y])=>!good(z(X,Y))))return;
      if(good(a)&&good(c)&&good(d)&&good(e)){
        const plane=(u,v)=>1/((1-u-v)/a+u/c+v/d);
        const flat=(actual,expected)=>good(actual)&&Math.abs(actual-expected)<.012+actual*.010;
        if(flat(e,plane(1,1))&&probes.every(([X,Y,u,v])=>flat(z(X,Y),plane(u,v)))){
          tri([x,y],[l,y],[l,b]);tri([x,y],[l,b],[x,b]);return;
        }
      }
    }
    cell(x,y,half);cell(cx,y,half);cell(x,cy,half);cell(cx,cy,half);
  }
  for(let y=0;y<N;y+=32)for(let x=0;x<N;x+=32)cell(x,y,32);
}

// Pack six photographic faces into one atlas and one opaque draw per anchor.
// UVs map to pixel centers inside each tile; no mipmap crosses tile boundaries.
function proxyMaterial(T, canvas, tileSize) {
  const map=new T.CanvasTexture(canvas);
  map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;
  map.minFilter=T.LinearFilter;map.magFilter=T.LinearFilter;
  const mat=new T.ShaderMaterial({
    uniforms:{map:{value:map},texelMargin:{value:.5/tileSize}},
    side:T.DoubleSide, toneMapped:false,
    vertexShader:`
      attribute vec4 anchorUVQ; varying vec4 cap;
      void main(){ cap=anchorUVQ; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
    `,
    fragmentShader:`
      uniform sampler2D map; uniform float texelMargin; varying vec4 cap;
      void main() {
        vec2 uv=clamp(cap.xy/cap.z,texelMargin,1.-texelMargin);
        float face=floor(cap.w+.5);
        vec2 tile=vec2(mod(face,3.),floor(face/3.));
        gl_FragColor=texture2D(map,(tile+uv)/vec2(3.,2.));
        #include <colorspace_fragment>
      }
    `
  });
  return {map,mat};
}

async function loadAnchor(T, anchor) {
  const tileSize = 640;
  const faces=await Promise.all(cubeFaces.map(async face=>{
    const [color,depth]=await Promise.all([
      loadImage(assetURL(anchor.colors||anchor.url,face.name+'.webp')),
      loadImage(assetURL(anchor.url,face.name+'.png'))
    ]);
    return {face,color,depth};
  }));
  const canvas=document.createElement('canvas');canvas.width=tileSize*3;canvas.height=tileSize*2;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.imageSmoothingQuality='high';
  const surface=collector(),background=collector();
  for(const [i,{face,color,depth}] of faces.entries()){
    ctx.drawImage(color,(i%3)*tileSize,Math.floor(i/3)*tileSize,tileSize,tileSize);
    meshFace(surface,background,face,i,packedDepth(depth));
    await yieldTask();
  }
  if(!surface.indices.length)throw Error('Unable to reconstruct anchor depth at '+anchor.url);
  const {map,mat}=proxyMaterial(T,canvas,tileSize);
  const skyMaterial=mat.clone();
  skyMaterial.uniforms.map.value=map;
  const shell=new T.Mesh(toGeometry(T,background),skyMaterial);
  shell.material.depthWrite=false;shell.material.depthTest=false;
  shell.renderOrder=-3;shell.frustumCulled=false;
  const mesh=new T.Mesh(toGeometry(T,surface),mat);
  mesh.position.fromArray(anchor.p);mesh.frustumCulled=false;
  return {p:mesh.position,shell,mesh,map,dispose(){mesh.geometry.dispose();shell.geometry.dispose();mat.dispose();shell.material.dispose();map.dispose()}};
}

export async function loadWalkProxy(T, anchors) {
  if(!anchors.length)throw Error('A walk proxy needs at least one room capture');
  const scene=new T.Scene(),available=[];
  let disposed=false;
  async function add(anchor) {
    if(disposed)return;
    try{
      const a=await loadAnchor(T,anchor);
      if(disposed){a.dispose();return}
      a.shell.visible=a.mesh.visible=false;scene.add(a.shell,a.mesh);available.push(a);
    }catch(e){console.warn('Room proxy anchor could not be loaded',anchor.url,e)}
  }
  // The first two capture points already cover both sides of the entrance.
  // Additional points can continue decoding in idle task slices while walking.
  let next=0;
  while(next<anchors.length&&available.length<2){await add(anchors[next++]);}
  if(!available.length)throw Error('No walk proxy anchor could be loaded');
  const ready=(async()=>{
    while(next<anchors.length&&!disposed){
      await new Promise(resolve=>{
        if(window.requestIdleCallback)window.requestIdleCallback(resolve,{timeout:250});
        else setTimeout(resolve,16);
      });
      await add(anchors[next++]);
    }
  })();
  let primary;
  function update(camera){
    const eye=camera.position;
    const sorted=available.slice().sort((a,b)=>eye.distanceToSquared(a.p)-eye.distanceToSquared(b.p));
    const nearest=sorted[0];
    // Hysteresis holds a preferred viewpoint across the midpoint of two captures.
    if(!primary||eye.distanceTo(primary.p)>eye.distanceTo(nearest.p)+.26)primary=nearest;
    const backup=sorted.find(a=>a!==primary);
    for(const a of available){a.shell.visible=a.mesh.visible=false;a.mesh.onAfterRender=()=>{}}
    primary.shell.visible=true;primary.shell.position.copy(eye);primary.mesh.visible=true;primary.mesh.renderOrder=0;
    if(backup && eye.distanceToSquared(primary.p)>.16*.16){
      // Draw the alternate surface first, with self-occlusion. Then clear just
      // depth; pixels from it remain visible only in holes of the nearer view.
      backup.mesh.visible=true;backup.mesh.renderOrder=-1;
      backup.mesh.onAfterRender=renderer=>renderer.clearDepth();
    }
  }
  return {scene,update,ready,dispose(){disposed=true;for(const a of available)a.dispose();scene.clear()}};
}
