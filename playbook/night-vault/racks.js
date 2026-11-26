import * as T from './vendor/three.module.js';

// Both the close storage rack and the reserve rank use the same small inventory
// of meshes. Only the two catalogue pieces need their full close-up models.
export function dressRanks(scene, models, wood, brass, ebony) {
  const ranks = new T.Group();
  ranks.name = '长兵木架与后排库藏';
  scene.add(ranks);
  const batches = new Map();
  const dummy = new T.Object3D();
  const box = new T.BoxGeometry(1,1,1);
  const shaft = new T.CylinderGeometry(.5,.54,1,9);
  const cuff = new T.CylinderGeometry(.5,.5,1,10);
  const rivet = new T.SphereGeometry(.5,7,4);
  const iron = new T.MeshStandardMaterial({
    color: 0x49463b, metalness: .58, roughness: .49,
    envMap: brass.envMap, envMapIntensity: .39
  });
  const metal = new T.MeshStandardMaterial({
    color: 0xb2b5a8, metalness: .62, roughness: .32,
    envMap: brass.envMap, envMapIntensity: .47, side: T.DoubleSide
  });
  const haft = new T.MeshStandardMaterial({
    color:0x78563a, map:wood.map, roughness:.64, metalness:.13
  });
  const cord = new T.MeshStandardMaterial({color:0x67382d,roughness:.94,side:T.DoubleSide});
  const worn = new T.MeshStandardMaterial({
    color:0x8e6846, metalness:.32, roughness:.60, envMap:brass.envMap,envMapIntensity:.23
  });

  function add(shape, material, position, scale=[1,1,1], rotation=[0,0,0]){
    if(!batches.has(material)) batches.set(material,new Map());
    const byGeo=batches.get(material);
    if(!byGeo.has(shape))byGeo.set(shape,[]);
    dummy.position.set(...position);dummy.scale.set(...scale);dummy.rotation.set(...rotation);dummy.updateMatrix();
    byGeo.get(shape).push(dummy.matrix.clone());
  }
  function timber(x,y,z,w,h,d) {add(box,wood,[x,y,z],[w,h,d]);}
  function peg(x,y,z,r=.027) {add(rivet,worn,[x,y,z],[r,r,r*.64]);}

  function extruded(path,depth,bevel) {
    const geometry=new T.ExtrudeGeometry(path,{depth,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:5});
    geometry.translate(0,0,-depth/2);
    return geometry;
  }
  // Shaped front apron: the lower edge changes depth around the central relief.
  const apron=new T.Shape();
  apron.moveTo(-1,.11);apron.lineTo(1,.11);apron.lineTo(1,-.16);
  apron.bezierCurveTo(.87,-.17,.87,-.075,.78,-.076);
  apron.lineTo(.29,-.076);apron.bezierCurveTo(.16,-.076,.16,-.18,0,-.18);
  apron.bezierCurveTo(-.16,-.18,-.16,-.076,-.29,-.076);apron.lineTo(-.78,-.076);
  apron.bezierCurveTo(-.87,-.075,-.87,-.17,-1,-.16);apron.closePath();
  const apronGeo=extruded(apron,.114,.009);
  // Flat pigment on old timber. The gaps and abrasion follow a deterministic pattern.
  const panel=document.createElement('canvas');panel.width=1024;panel.height=120;
  const ctx=panel.getContext('2d');
  ctx.strokeStyle='rgba(190,150,87,.87)';ctx.lineWidth=2;
  ctx.strokeRect(9,8,1006,103);
  for(let i=0;i<16;i++){
    let x=14+i*62.4;
    ctx.beginPath();ctx.moveTo(x,17);ctx.lineTo(x+50,17);ctx.lineTo(x+50,43);ctx.lineTo(x+27,43);ctx.lineTo(x+27,28);ctx.lineTo(x+41,28);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x+55,97);ctx.lineTo(x+6,97);ctx.lineTo(x+6,73);ctx.lineTo(x+28,73);ctx.lineTo(x+28,85);ctx.lineTo(x+15,85);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x+2,58);ctx.bezierCurveTo(x+15,51,x+24,46,x+32,54);ctx.bezierCurveTo(x+42,65,x+49,66,x+62,56);ctx.stroke();
  }
  let seed=1523;const noise=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  ctx.globalCompositeOperation='destination-out';
  for(let i=0;i<5700;i++){ctx.fillStyle='rgba(0,0,0,'+(.2+noise()*.65)+')';ctx.fillRect(noise()*1024,noise()*120,1+noise()*7,1+noise()*1.4)}
  const map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const relief=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,color:0xd4bc93,roughness:.72});
  const reliefGeo=new T.PlaneGeometry(1,1);

  const slots=[1.01,1.37,1.69,2.05,2.45,2.84,3.23,3.68,4.09,4.47,4.83];
  function registerRail(xMin,xMax,z,y,centers,r,depth){
    // The front edge follows each circular opening. Seen from above, each
    // shaft sits in its own open U-shaped slot in the comb.
    const sh=new T.Shape();
    sh.moveTo(xMin,-depth);sh.lineTo(xMax,-depth);sh.lineTo(xMax,depth*.22);
    for(const x of [...centers].reverse()){
      sh.lineTo(x+r,depth*.22);sh.lineTo(x+r,0);
      sh.absarc(x,0,r,0,-Math.PI,true);sh.lineTo(x-r,depth*.22);
    }
    sh.lineTo(xMin,depth*.22);sh.closePath();
    const geo=extruded(sh,.115,.0075);
    // local y is depth (positive toward the camera); extrusion is vertical.
    geo.rotateX(Math.PI*.5);
    add(geo,wood,[0,y,z]);
  }
  function frame(x1,x2,z,centers,near){
    const front=z+.30, width=x2-x1,center=(x1+x2)*.5;
    const upper=near?.1:-.28;
    const height=upper+1.51;
    for(const x of [x1,x2]){
      timber(x,-1.721,z,.32,.16,.9);
      add(box,ebony,[x,-1.624,z],[.25,.036,.69]);
      timber(x,height*.5-1.62,z-.09,.165,height,.20);
      add(box,iron,[x,-1.51,front-.019],[.23,.18,.035]);
      // Small stepped blocks retain the rail in the end posts.
      timber(x,upper-.06,z-.09,.22,.20,.29);
      add(box,worn,[x,upper+.06,z-.09],[.188,.035,.245]);
      for(const y of [-1.54,-1.47,upper-.055])peg(x,y,y<-.5?front+.003:z+.064);
    }
    timber(center,-1.52,z,width+.15,.14,.62);
    add(box,ebony,[center,-1.437,z],[width+.19,.036,.66]);
    timber(center,-1.38,z,width+.1,.083,.50);
    add(apronGeo,wood,[center,-1.51,front],[width*.49,1,1]);
    if(near)add(reliefGeo,relief,[center,-1.493,front+.068],[width*.88,.145,1]);
    for(const x of centers){
      add(cuff,iron,[x,-1.329,z+.01],[.122,.011,.122]);
      // The dark metal rim around each recessed socket catches side light.
      add(cuff,ebony,[x,-1.321,z+.01],[.079,.008,.079]);
    }
    registerRail(x1-.12,x2+.12,z+.003,upper,centers,.071,.19);
    timber(center,-.96,z-.11,width,.082,.102);
    if(near){
      add(box,worn,[center,upper-.031,z-.195],[width,.016,.016]);
      for(const x of [x1+.24,center,x2-.24])peg(x,upper,z-.187,.031);
    }
  }
  frame(.78,5.08,-1.875,slots,true);

  // Longitudinal facets share two-sided normals along a central ridge.
  function leaf(outline,thickness){
    const pts=[],h=outline.reduce((sum,p)=>sum+p[1],0)/outline.length;
    for(let side of [-1,1]){
      const centre=[0,h,thickness*side];
      for(let j=0;j<outline.length;j++){
        const a=outline[j],b=outline[(j+1)%outline.length];
        pts.push(...centre,...(side>0?[a[0],a[1],0,b[0],b[1],0]:[b[0],b[1],0,a[0],a[1],0]));
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();return g;
  }
  const heads=[
    leaf([[0,0],[-.052,.07],[-.068,.16],[0,.43],[.072,.16],[.045,.06]],.028),
    leaf([[0,0],[-.04,.08],[-.074,.22],[-.031,.34],[.018,.51],[.046,.33],[.082,.205],[.036,.08]],.023),
    leaf([[-.028,.0],[-.082,.09],[-.069,.21],[.014,.36],[.055,.44],[.063,.26],[.081,.15],[.046,.07]],.029)
  ];
  const crescent=new T.Shape();crescent.moveTo(0,.035);crescent.quadraticCurveTo(.18,.09,.22,.29);crescent.quadraticCurveTo(.25,.395,.225,.46);crescent.quadraticCurveTo(.415,.24,.282,.12);crescent.quadraticCurveTo(.17,.018,0,-.024);crescent.closePath();
  const wing=extruded(crescent,.035,.009);
  // A single faceted silk mantle replaces dozens of thread-by-thread curves.
  const cloth=[];
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,b=(j+1)*Math.PI/6;
    const low=(n,ang)=>{const radius=.073+.022*Math.cos(ang*3);return [Math.cos(ang)*radius-.047,-.20-.065*(n%2)-.031*Math.sin(ang*2),Math.sin(ang)*radius*.76];};
    const A=[.037*Math.cos(a),0,.037*Math.sin(a)],B=[.037*Math.cos(b),0,.037*Math.sin(b)],C=low(j+1,b),D=low(j,a);cloth.push(...A,...B,...D,...D,...B,...C);
  }
  const fringe=new T.BufferGeometry();fringe.setAttribute('position',new T.Float32BufferAttribute(cloth,3));fringe.computeVertexNormals();
  function inventory(x,z,top,n,far=false){
    const bottom=-1.32, length=top-bottom-.46;
    const a=(n%3-1)*(far?.021:.015),dx=Math.sin(a),dy=Math.cos(a);
    function unit(g,m,y,w,h,d,yRot=0){add(g,m,[x+dx*y,bottom+dy*y,z],[w,h,d],[0,yRot,-a])}
    const radius=far?.044:.06;
    unit(shaft,haft,length/2,radius,length,radius);
    unit(cuff,worn,length-.038,radius*1.27,.088,radius*1.27);
    unit(cuff,ebony,.19,radius*1.15,.065,radius*1.15);
    unit(heads[n%3],metal,length,1,1,1,Math.sin(n*3)*.33);
    if(n%5===2)unit(wing,metal,length-.065,.77,1,.8);
    if(n%3!==1)unit(fringe,cord,length-.077,1,n%2?.78:1.1,1,n*.83);
    if(!far)unit(cuff,brass,length-.079,radius*1.8,.033,radius*1.8);
  }
  const tips=[1.42,1.99,1.47,0,1.75,2.11,1.45,0,1.57,1.90,1.45];
  slots.forEach((x,i)=>{if(tips[i])inventory(x,-1.875,tips[i],i)});
  const reserve=[2.60,2.98,3.32,3.67,4.01,4.34,4.68,5.01];
  frame(2.42,5.19,-3.45,reserve,false);
  reserve.forEach((x,n)=>inventory(x,-3.45,1.37+.18*Math.sin(n*2.7)+.13*(n%2),n+3,true));

  // Repeating shafts, tassels and collars are instanced. Mixed static shapes
  // sharing one material are combined, keeping one draw per material.
  for(const [material,byGeometry] of batches){
    if(byGeometry.size===1){
      const [geometry,matrices]=byGeometry.entries().next().value;
      if(matrices.length>2){
        const instanced=new T.InstancedMesh(geometry,material,matrices.length);
        matrices.forEach((matrix,i)=>instanced.setMatrixAt(i,matrix));
        instanced.instanceMatrix.needsUpdate=true;
        instanced.castShadow=true;instanced.receiveShadow=true;instanced.computeBoundingSphere();
        ranks.add(instanced);continue;
      }
    }
    const positions=[],normals=[],uv=[];
    for(const [geometry,matrices] of byGeometry){
      const src=geometry.index?geometry.toNonIndexed():geometry;
      const coords=src.getAttribute('position'),nrm=src.getAttribute('normal'),tex=src.getAttribute('uv');
      const vertex=new T.Vector3(),normal=new T.Vector3(),normalM=new T.Matrix3();
      for(const m of matrices){
        normalM.getNormalMatrix(m);
        for(let j=0;j<coords.count;j++){
          vertex.fromBufferAttribute(coords,j).applyMatrix4(m);positions.push(vertex.x,vertex.y,vertex.z);
          normal.fromBufferAttribute(nrm,j).applyMatrix3(normalM).normalize();normals.push(normal.x,normal.y,normal.z);
          uv.push(tex?tex.getX(j):0,tex?tex.getY(j):0);
        }
      }
      if(src!==geometry)src.dispose();
    }
    const out=new T.BufferGeometry();
    out.setAttribute('position',new T.Float32BufferAttribute(positions,3));out.setAttribute('normal',new T.Float32BufferAttribute(normals,3));out.setAttribute('uv',new T.Float32BufferAttribute(uv,2));out.computeBoundingSphere();
    const obj=new T.Mesh(out,material);obj.castShadow=material!==relief;obj.receiveShadow=true;ranks.add(obj);
  }
  return ranks;
}
