import * as T from './vendor/three.module.js';

// The aisle uses the flagstones and reflected lamp light sampled from the entrance art.
// Subdivision lets the foreshortened reference resolve into a level plane in the room.
export async function addAisle(scene) {
  const map=await new T.TextureLoader().loadAsync(new URL('./threshold.webp',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
  const geo=new T.PlaneGeometry(6.9,10.5,32,48);
  geo.rotateX(-Math.PI/2);
  const uv=geo.attributes.uv;
  const colors=new Float32Array(uv.count*4);
  for(let i=0;i<uv.count;i++){
    const x=uv.getX(i),z=1-uv.getY(i),depth=1/(1.8-z*.82);
    const near=(depth-1/1.8)/(1/.98-1/1.8);
    const left=350+(205-350)*near,right=490+(668-490)*near;
    const fade=T.MathUtils.smoothstep(Math.min(x,1-x),0,.14)*T.MathUtils.smoothstep(Math.min(z,1-z),0,.09);
    uv.setXY(i,(left+(right-left)*x)/1100,1-(404+near*214)/619);
    colors.set([.92,.95,1,fade*.74],i*4);
  }
  geo.setAttribute('color',new T.BufferAttribute(colors,4));
  const floor=new T.Mesh(geo,new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false}));
  floor.position.set(-.24,-1.799,.32);floor.renderOrder=-1;scene.add(floor);
}

// Small beams of scattered light occupy the actual path from the lattice to the aisle.
export function addMoonlight(scene) {
  const geometry=new T.BufferGeometry(),positions=[],colors=[],indices=[];
  for(let j=0;j<7;j++){
    const t=j/6,x=-1.26+t*1.18,y=2.30-.32*t;
    const endX=x+1.51,endZ=.69+t*.75;
    const width=.055+(j%3)*.037;
    const start=positions.length/3;
    for(let n=0;n<7;n++){
      const k=n/6,w=width*(1+3.3*k);
      for(let side=-1;side<=1;side++){
        positions.push(x+(endX-x)*k+side*w,y+(-1.78-y)*k,-6.8+(endZ+6.8)*k);
        colors.push(.40,.54,.73,side===0?Math.sin(Math.PI*(k*.91+.025))*.22:0);
      }
      if(n<6){let a=start+n*3;indices.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5)}
    }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);
  const m=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,toneMapped:false}));scene.add(m);
}
