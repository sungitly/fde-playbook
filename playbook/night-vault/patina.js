import * as T from './vendor/three.module.js';

// Projective UV quads in the packed atlas cropped from the entrance image.
const imageWidth=640,imageHeight=512;
const swatches={
  silk:[[363.08,7.13],[442.12,19.29],[425.4,201.71],[357.0,178.91]],
  hanging:[[273.08,7.38],[343.0,25.63],[327.8,208.05],[265.48,195.89]],
  rolls:[[10.28,363.33],[133.4,366.37],[130.36,439.34],[7.24,443.9]],
  boxes:[[463.72,7.07],[580.76,13.15],[571.64,137.8],[457.64,153.01]],
  jars:[[432.28,323.16],[550.84,323.16],[553.88,405.25],[429.24,412.85]],
  cases:[[300.36,223.14],[412.84,236.82],[414.36,315.87],[291.24,314.35]],
  books:[[443.88,427.99],[512.28,429.51],[509.24,462.96],[437.8,461.44]],
  lacquer:[[342.2,428.0],[422.76,437.12],[421.24,482.72],[343.72,478.16]],
  doorTop:[[459.28,168.69],[626.48,186.93],[624.96,308.55],[457.76,284.23]],
  brassTop:[[97.12,250.03],[276.48,307.8],[274.96,348.84],[95.6,294.11]],
  knocker:[[103.0,7.64],[250.44,44.12],[241.32,235.67],[95.4,231.11]],
  brassBottom:[[151.16,375.59],[327.48,363.43],[325.96,418.16],[148.12,436.4]],
  groove:[[12.08,29.8],[80.48,7.0],[80.48,280.64],[7.52,303.44]],
};
function sourceUV(corners,u,v){
  // Homography from a unit rectangle to four source points removes the source viewpoint.
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=corners;
  const a=x1-x2,b=x3-x2,c=y1-y2,d=y3-y2,px=x0-x1+x2-x3,py=y0-y1+y2-y3;
  const det=a*d-b*c,g=(px*d-b*py)/det,h=(a*py-px*c)/det,den=1+g*u+h*v;
  return [((x1-x0+g*x1)*u+(x3-x0+h*x3)*v+x0)/den/imageWidth,
    1-((y1-y0+g*y1)*u+(y3-y0+h*y3)*v+y0)/den/imageHeight];
}
export function addPatina(scene,hall){
  const root=new T.Group();root.name='门画原纹 · 锦缎与库具';scene.add(root);
  let timber,metal;
  hall?.traverse(m=>{if(!timber&&m.isInstancedMesh&&m.material?.map&&m.material?.normalMap)timber=m.material;
    if(!metal&&m.isInstancedMesh&&m.material?.metalness>.50)metal=m.material});
  timber??=new T.MeshStandardMaterial({color:0x473123,roughness:.87});
  metal??=new T.MeshStandardMaterial({color:0x816542,metalness:.54,roughness:.61});
  const black=new T.MeshStandardMaterial({color:0x211c15,roughness:.82});
  const texture=new T.TextureLoader().load(new URL('./textures/threshold-patina.webp',import.meta.url).href);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2;
  const glaze=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false});
  glaze.color.setScalar(1.43);
  const pos=[],uv=[],idx=[],batches=new Map(),dummy=new T.Object3D();
  function patch(swatch,cols,rows,surface){
    const start=pos.length/3,src=swatches[swatch];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const u=i/cols,v=j/rows;
      pos.push(...surface(u,v));uv.push(...sourceUV(src,u,v))}
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=start+j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;idx.push(a,c,b,b,c,d)}
  }
  function box(m,x,y,z,w,h,d,ry=0,rz=0){
    dummy.position.set(x,y,z);dummy.rotation.set(0,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();
    if(!batches.has(m))batches.set(m,[]);batches.get(m).push(dummy.matrix.clone());
  }
  function transform(x,z,ry,u,y,depth){
    return [x+u*Math.cos(ry)+depth*Math.sin(ry),y,z-u*Math.sin(ry)+depth*Math.cos(ry)];
  }
  function cabinet(x,z,ry,width,bays){
    const depth=.51,bottom=bays[0][0]-.08,top=bays.at(-1)[1]+.08;
    function local(m,u,y,d,w,h,l){const pt=transform(x,z,ry,u,y,d);box(m,...pt,w,h,l,ry)}
    for(const sign of [-1,1]){
      local(timber,sign*(width/2-.036),(top+bottom)/2,0,.077,top-bottom,depth+.06);
      local(black,sign*(width/2-.037),bottom+.10,.20,.075,.18,.11)
    }
    local(black,0,(top+bottom)/2,-.23,width-.12,top-bottom,.08);
    for(const [low,high,motif] of bays){
      const half=width*.5-.076;local(timber,0,low-.044,.005,width,.084,depth+.12);
      patch(motif,5,3,(u,v)=>transform(x,z,ry,(u-.5)*2*half,high-v*(high-low),.13+.02*Math.sin(Math.PI*u)));
      for(const s of [-1,1])local(metal,s*width*.41,low-.04,.32,.021,.032,.016);
    }
    local(timber,0,top+.01,.007,width+.11,.10,depth+.14);
  }
  cabinet(-5.47,-2.69,.34,1.17,[[-1.62,-.80,'boxes'],[-.66,-.14,'rolls'],[-.02,.56,'jars'],[.67,1.37,'cases']]);
  cabinet(5.32,-3.71,-.17,1.04,[[-.57,-.23,'lacquer'],[-.16,.16,'books'],[.24,.59,'rolls']]);

  // A bowed embroidered runner comes across the tabletop, turns its edge and drops under its own weight.
  const clothX=2.77,clothWidth=.395;
  patch('silk',12,18,(u,v)=>{
    const waves=Math.sin(u*15+.65*v)*.009+Math.sin(u*6-.4)*.008;
    return [clothX+(u-.5)*clothWidth-.023*v,-.696-.60*v+.017*v*v*Math.sin(u*4.5),1.945+waves+.015*Math.sin(v*4.1)]
  });
  patch('silk',12,8,(u,v)=>[clothX+(u-.5)*clothWidth,-.695+.008*Math.sin(u*13)*v,1.57+v*.376]);
  // The heraldic pendant replaces the hand-lettered left banner.
  box(timber,-2.54,2.48,-3.95,.76,.067,.074);
  for(const s of [-1,1])box(metal,-2.54+s*.31,2.46,-3.93,.029,.09,.024);
  patch('hanging',12,12,(u,v)=>[-2.54+(u-.5)*.67-.058*v,2.445-v*1.66+.029*Math.sin(Math.PI*u)*v,
    -3.91+.039*Math.sin(2.3*Math.PI*u+.7*v)+v*.035]);

  // Door leaves are turned back against the aisles; only their inside edges frame the entrance.
  function door(x,angle){
    const z=2.1,w=.96,midY=.47;
    function board(m,u,y,d,bw,bh,bd){box(m,...transform(x,z,angle,u,y,d),bw,bh,bd,angle)}
    board(timber,0,midY,0,w,4.45,.19);
    function panel(motif,lo,hi,left,right,depth){
      patch(motif,5,5,(u,v)=>transform(x,z,angle,left+u*(right-left),hi-v*(hi-lo),depth));
    }
    panel('doorTop',1.39,2.61,-.446,.446,.098);
    panel('groove',-1.65,-.72,-.446,.446,.098);
    panel('brassTop',1.14,1.36,-.49,.49,.111);
    panel('brassBottom',-.73,-.49,-.49,.49,.111);
    panel('knocker',-.48,1.13,-.443,.443,.104);
    for(const s of [-1,1])board(black,s*.476,midY,.11,.042,4.46,.055);
  }
  door(-5.84,1.17);door(5.93,-1.17);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeBoundingSphere();
  const detail=new T.Mesh(geo,glaze);root.add(detail);
  const cube=new T.BoxGeometry(1,1,1);
  for(const [m,instances] of batches){const batch=new T.InstancedMesh(cube,m,instances.length);
    instances.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));batch.receiveShadow=true;root.add(batch)}
  return root;
}
