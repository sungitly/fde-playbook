import * as T from './vendor/three.module.js';

const HALF = Math.PI / 2;
function randomSource(seed) {
  return () => ((seed = Math.imul(1664525,seed) + 1013904223 | 0) >>> 0) / 4294967296;
}
function painted(width,height,paint,repeatX=1,repeatY=1){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  paint(canvas.getContext('2d'),width,height);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeatX,repeatY);map.anisotropy=4;return map;
}
// The color, OpenGL normal, and packed occlusion/roughness maps share
// one physically consistent UV transform. The non-color maps remain linear.
const loader = new T.TextureLoader();
async function measuredSurface(name, repeatX, repeatY, strength, rotation=0) {
  const [map, normalMap, arm] = await Promise.all(['diff','nor_gl','arm'].map(
    type => loader.loadAsync(new URL('./textures/'+name+'_'+type+'.webp', import.meta.url).href)
  ));
  map.colorSpace=T.SRGBColorSpace;
  for(const tex of [map,normalMap,arm]) {
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.repeat.set(repeatX,repeatY);tex.rotation=rotation;
    tex.anisotropy=4;tex.needsUpdate=true;
  }
  return {map,normalMap,normalScale:new T.Vector2(strength,strength),
    roughnessMap:arm,aoMap:arm,aoMapIntensity:.72};
}
const [woodSurface,wallSurface,floorSurface]=await Promise.all([
  measuredSurface('dark_wood',1,.72,.70,HALF),
  measuredSurface('medieval_blocks_03',5.25,2.3,1.18),
  measuredSurface('stone_floor',2.95,2.33,1.36)
]);
function material(color,opts={}){return new T.MeshStandardMaterial({color,roughness:.84,...opts})}
function lanternSkin(){
  const rand=randomSource(31);
  return painted(256,256,(g,w,h)=>{
    const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#944223');l.addColorStop(.18,'#df9360');l.addColorStop(.5,'#f7c483');l.addColorStop(.82,'#dc8852');l.addColorStop(1,'#793b29');g.fillStyle=l;g.fillRect(0,0,w,h);
    for(let i=0;i<2000;i++){g.fillStyle=rand()<.5?'#3b1d1314':'#ffe1bd15';g.fillRect(rand()*w,rand()*h,rand()*6+.3,.6)}
    for(let y=4;y<h;y+=7){g.fillStyle='#6d452124';g.fillRect(0,y,w,1)}
  })
}

export function buildRoom(scene) {
  const group=new T.Group();group.name='古木库房';scene.add(group);

  const beams=material(0xa78a6a,{...woodSurface,roughness:.84}),
        vermilion=material(0x92603e,{...woodSurface,roughness:.78}),
        trim=material(0x5c3c2a,{roughness:.66}),
        boards=material(0xa48d6e,{...woodSurface,roughness:.88}),
        brass=material(0x997549,{metalness:.57,roughness:.56}),
        oxidized=material(0x403f35,{metalness:.45,roughness:.7}),
        nearBlack=material(0x292a24);
  const shapes={box:new T.BoxGeometry(1,1,1),column:new T.CylinderGeometry(.5,.53,1,20),round:new T.CylinderGeometry(.5,.5,1,20),sphere:new T.SphereGeometry(.5,16,8)};
  const batches=new Map(),dummy=new T.Object3D();
  function put(shape,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    if(!batches.has(mat))batches.set(mat,new Map());const store=batches.get(mat);
    if(!store.has(shape))store.set(shape,[]);dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();store.get(shape).push(dummy.matrix.clone());
  }
  function box(mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){put('box',mat,x,y,z,w,h,d,rx,ry,rz)}
  function round(mat,x,y,z,w,h,d){put('round',mat,x,y,z,w,h,d)}
  function beam(x,y,z,length,width,depth,axis,mat=beams){
    if(axis==='x')box(mat,x,y,z,width,length,depth,0,0,HALF);
    else if(axis==='z')box(mat,x,y,z,width,length,depth,HALF,0,0);
    else box(mat,x,y,z,width,length,depth);
  }
  function plane(mat,w,h,x,y,z,rx=0,ry=0){
    const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.receiveShadow=true;group.add(m);return m
  }
  const floorMat=material(0xb9b8ac,{...floorSurface,roughness:.95});
  plane(floorMat,13.4,10.6,0,-1.802,.07,-HALF);
  const wallMat=material(0xbcbcb6,{...wallSurface,roughness:.97});
  // Cut an actual opening through the rear shell. The moon, trees and carved screens
  // sit on three different depth planes and separate when the visitor moves.
  for(const x of [-4.84,4.84])plane(wallMat,3.58,5.86,x,1.1,-4.62);
  plane(wallMat,6.1,1.02,0,-1.31,-4.62);
  plane(wallMat,6.1,1.34,0,3.41,-4.62);
  const random=randomSource(4362);
  const sky=painted(1024,640,(g,w,h)=>{
    const night=g.createLinearGradient(0,0,0,h);
    night.addColorStop(0,'#102131');night.addColorStop(.5,'#40566a');night.addColorStop(1,'#263743');
    g.fillStyle=night;g.fillRect(0,0,w,h);
    // A mottled illuminated disc and two halos, small enough to read through the lattice.
    const mx=466,my=177,mr=19;
    const halo=g.createRadialGradient(mx,my,0,mx,my,110);
    halo.addColorStop(0,'rgba(226,239,255,.75)');halo.addColorStop(.23,'rgba(173,201,222,.33)');halo.addColorStop(1,'rgba(150,169,201,0)');
    g.fillStyle=halo;g.fillRect(0,0,w,h);
    g.save();g.beginPath();g.arc(mx,my,mr,0,Math.PI*2);g.clip();g.fillStyle='#f8f4de';g.fillRect(mx-mr,my-mr,mr*2,mr*2);
    for(let i=0;i<125;i++){g.fillStyle='rgba(137,144,140,'+(random()*.22)+')';g.beginPath();g.ellipse(mx+(random()-.5)*mr*2,my+(random()-.5)*mr*2,random()*3.6+.2,random()*2.9+.2,random(),0,Math.PI*2);g.fill()}
    g.restore();
    for(let j=0;j<3;j++){
      g.fillStyle=['#2c4052','#243846','#182a36'][j];g.beginPath();g.moveTo(0,h);
      for(let x=0;x<=w;x+=3){g.lineTo(x,395+j*51+Math.sin(x/108+j)*39+Math.cos(x/45+j*2)*18+Math.sin(x/11+j)*4)}
      g.lineTo(w,h);g.closePath();g.fill();
    }
  });
  plane(new T.MeshBasicMaterial({map:sky,toneMapped:false,fog:false}),12.8,8.0,0,.63,-7.20);
  const boughs=painted(1024,640,(g,w,h)=>{
    g.lineCap='round';
    function twig(x,y,len,angle,thick,depth){
      const x2=x+Math.cos(angle)*len,y2=y+Math.sin(angle)*len;
      g.strokeStyle=depth<3?'#18262a':'#142023';g.lineWidth=thick;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x2)*.5+len*.06,(y+y2)*.5,x2,y2);g.stroke();
      if(depth>0){
        twig(x2,y2,len*(.65+random()*.12),angle-.24-random()*.37,thick*.72,depth-1);
        twig(x2,y2,len*(.59+random()*.17),angle+.25+random()*.34,thick*.68,depth-1);
      }else{
        for(let k=0;k<16;k++){const dx=(random()-.5)*23,dy=(random()-.5)*13;g.fillStyle=random()>.5?'#17282c':'#1d3034';g.beginPath();g.ellipse(x2+dx,y2+dy,1+random()*3,.8+random()*1.45,angle+random(),0,Math.PI*2);g.fill()}
      }
    }
    twig(-60,h+25,205,-1.05,18,6);twig(w*.94,h+30,176,-2.01,14,6);
    twig(w+30,h*.65,126,-2.51,11,5);twig(-35,h*.59,98,-.55,6,5);
  });
  plane(new T.MeshBasicMaterial({map:boughs,alphaTest:.42,toneMapped:false,fog:false}),10.6,5.85,0,1.06,-5.92);
  // Rear joinery. A partly opened upper casement leaves a sight line to the moon.
  for(const x of [-2.99,-1.51,0,1.51,2.99])box(beams,x,.96,-4.48,.115,3.68,.17);
  for(const y of [-.81,.58,.72,2.72])box(beams,0,y,-4.46,6.14,.12,.19);
  for(const x of [-2.25,-.75,.75,2.25]){
    for(const [bottom,top] of [[-.74,.50],[.80,2.65]]){
      const open=x===-.75&&bottom>.5, ay=open?-.89:0;
      const cx=open?-1.50+Math.cos(ay)*.74:x,cz=open?-4.43-Math.sin(ay)*.74:-4.43;
      function stick(u,v,w,h,d,mat){
        box(mat,cx+Math.cos(ay)*u,v,cz-Math.sin(ay)*u,w,h,d,0,ay,0);
      }
      const mid=(bottom+top)*.5,height=top-bottom;
      for(const edge of [-1,1])stick(edge*.69,mid,.052,height,.08,boards);
      for(const y of [bottom,top])stick(0,y,1.43,.057,.085,boards);
      for(let col=-3;col<=3;col++)stick(col*.169,mid,.022,height,.041,trim);
      const rows=Math.round(height/.234);
      for(let row=1;row<rows;row++)stick(0,bottom+row*height/rows,1.35,.020,.043,trim);
      for(const edge of [-1,1]){
        stick(edge*.487,bottom+height*.56,.044,height*.86,.06,boards);
        stick(edge*.53,bottom+height*.91,.27,.035,.055,boards);
        stick(edge*.53,bottom+height*.13,.27,.035,.055,boards);
      }
    }
  }
  box(beams,0,-.88,-4.4,6.32,.13,.32);
  // Recessed rail-and-stile panelling at the ends of the rear hall.
  for(const sign of [-1,1]){
    for(let i=0;i<7;i++){
      const x=sign*(3.34+i*.40);
      box(i%3===0?beams:boards,x,.77,-4.53,.386,4.11,.083);
      for(const edge of [-1,1])box(trim,x+edge*.151,.77,-4.47,.019,3.84,.035);
    }
    for(const y of [-1.20,-.32,1.98,2.77])box(beams,sign*4.71,y,-4.42,3.19,.104,.15);
  }

  plane(wallMat,10.4,5.86,-6.5,1.1,.38,0,HALF);plane(wallMat,10.4,5.86,6.5,1.1,.38,0,-HALF);
  const wallBase=material(0x565246,{roughness:.95});
  box(wallBase,0,-1.51,-4.56,13.1,.58,.14);beam(0,-1.18,-4.46,13.2,.09,.14,'x',trim);
  for(const s of [-1,1]){
    box(wallBase,s*6.45,-1.51,.17,.14,.58,10);beam(s*6.34,-1.18,.17,10,.14,.09,'z',trim);
  }
  // The heavy eave continues through the side aisles. Bracket tiers project into the room.
  function column(x,z){
    round(wallBase,x,-1.66,z,.52,.28,.52);round(oxidized,x,-1.5,z,.41,.06,.41);
    put('column',vermilion,x,.87,z,.32,4.74,.32);
    for(const y of [-1.42,2.75,2.83])round(nearBlack,x,y,z,.335,.035,.335);
    for(const [y,w,h,d] of [[2.88,.44,.14,.45],[3.06,.69,.18,.64],[3.25,1,.18,.81],[3.47,1.28,.16,.93]]){
      box(beams,x,y,z,w,h,d);for(const s of [-1,1])box(vermilion,x+s*w*.32,y+h*.55,z,w*.17,.14,d*.78,0,0,s*-.16);
    }
  }
  for(const x of [-6.13,-3.22,0,3.22,6.13])column(x,-4.20);
  for(const z of [-.95,2.74])for(const s of [-1,1])column(s*6.13,z);
  for(const z of [-4.13,-.95,2.74]){
    beam(0,3.72,z,12.6,.32,.46,'x');beam(0,3.49,z+.012,12.58,.065,.48,'x',vermilion);
    for(const x of [-4.8,-1.6,1.6,4.8])box(trim,x,3.7,z+.24,.28,.28,.025,0,0,Math.PI/4);
  }
  for(const x of [-6.15,6.15])beam(x,3.69,.14,10.2,.34,.39,'z');
  for(let x=-6.45;x<6.6;x+=.46)beam(x,4.045,.14,10.5,.11,.17,'z');
  box(nearBlack,0,4.19,.14,13.25,.12,10.5);
  // Side windows admit a dim blue night fill; the open rear lattice carries the key light.
  const paperMat=material(0x334349,{emissive:0x263c48,emissiveIntensity:.34,roughness:1});
  for(const s of [-1,1]){
    for(const z of [-2.63,.89,4.24]){
      const x=s*6.39,y=1.06,w=2.3,h=2.42;
      box(trim,x,y,z,.16,h+.22,w+.22);box(paperMat,x-s*.098,y,z,.032,h,w);
      const fx=x-s*.15;
      for(const edge of [-1,1]){
        beam(fx,y,z+edge*w*.5,h+.17,.08,.105,'y',boards);
        beam(fx,y+edge*h*.5,z,w+.14,.095,.09,'z',boards);
      }
      for(let u=-1;u<1.01;u+=.33333)box(trim,fx,y,z+u,h*.021,h,.032);
      for(let v=-.96;v<1;v+=.325)box(trim,fx,y+v,z,.055,.031,w);
      for(const u of [-.72,0,.72])for(const v of [-.65,.65]){
        for(const q of [-1,1]){box(boards,fx-s*.01,y+v+q*.25,z+u,.045,.035,.50);box(boards,fx-s*.01,y+v,z+u+q*.25,.045,.50,.035)}
      }
      box(beams,fx-s*.02,y-h*.5-.043,z,.25,.12,w+.31);
    }
  }
  // Worn gilding is burned into one shared transparent print, not a mesh per flake.
  const gilding=painted(128,512,(g,w,h)=>{
    const rng=randomSource(465);g.lineWidth=2;g.strokeStyle='#917347';g.lineCap='round';
    for(const x of [16,111]){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
    for(let y=0;y<h;y+=100)for(const a of [-1,1]){
      g.beginPath();g.moveTo(64,y);g.bezierCurveTo(64+a*8,y+16,64+a*40,y+20,64+a*36,y+42);
      g.bezierCurveTo(64+a*30,y+67,64-a*4,y+54,64+a*8,y+39);g.bezierCurveTo(64+a*15,y+33,64+a*22,y+42,64+a*16,y+45);g.stroke();
      g.beginPath();g.moveTo(64+a*27,y+23);g.lineTo(64+a*40,y+17);g.lineTo(64+a*34,y+33);g.stroke();
    }
    g.globalCompositeOperation='destination-out';for(let i=0;i<4200;i++){g.fillStyle='rgba(0,0,0,'+(.2+rng()*.8)+')';g.fillRect(rng()*w,rng()*h,1+rng()*7,1+rng()*3)}
  });
  const gilded=new T.MeshBasicMaterial({map:gilding,alphaTest:.33,depthWrite:false,color:0xb09975});
  for(const x of [-3.22,3.22])plane(gilded,.215,2.53,x,1.20,-4.022);
  // Dark ceiling baffles behind the beams create readable silhouettes in lamplight.
  const lanternPaper=lanternSkin(),paperGlow=material(0xffc894,{map:lanternPaper,emissiveMap:lanternPaper,emissive:0xffb175,emissiveIntensity:1.05,roughness:.98});
  const glowMap=painted(128,128,(g,w,h)=>{const r=g.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.5);r.addColorStop(0,'rgba(255,198,108,.44)');r.addColorStop(.22,'rgba(243,154,62,.16)');r.addColorStop(.59,'rgba(201,100,37,.035)');r.addColorStop(1,'rgba(234,142,55,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
  function lantern(x,y,z,intensity){
    const chainTop=3.94,chainBase=y+.455;
    beam(x,(chainTop+chainBase)/2,z,chainTop-chainBase,.025,.025,'y',oxidized);
    const hood=new T.Mesh(new T.CylinderGeometry(.112,.332,.145,8),trim);
    hood.rotation.y=Math.PI/8;hood.position.set(x,y+.355,z);group.add(hood);
    round(brass,x,y+.436,z,.22,.022,.22);round(oxidized,x,y-.345,z,.43,.05,.43);
    const skin=new T.Mesh(new T.CylinderGeometry(.23,.23,.56,8,1,false),paperGlow);
    skin.position.set(x,y,z);group.add(skin);
    for(const h of [-.31,-.267,.267,.31])round(h===-.31||h===.31?trim:brass,x,y+h,z,.53,.041,.53);
    for(let j=0;j<8;j++){const a=Math.PI*2*j/8;box(trim,x+.228*Math.sin(a),y,z+.228*Math.cos(a),.021,.56,.021)}
    for(let j=0;j<8;j++){
      const a=(j+.5)*Math.PI*.25,dx=Math.sin(a),dz=Math.cos(a),px=x+dx*.218,pz=z+dz*.218;
      for(const yOff of [-.195,.17])box(trim,px,y+yOff,pz,.192,.013,.014,0,a,0);
      for(const side of [-1,1]){
        box(trim,px+side*.045*dz,y+.199,pz-side*.045*dx,.012,.062,.014,0,a,0);
        box(trim,px+side*.062*dz,y-.205,pz-side*.062*dx,.012,.095,.014,0,a,0);
      }
    }
    for(const s of [-1,1])for(const t of [-1,1]){
      const tx=x+s*.126,tz=z+t*.122;beam(tx,y-.43,tz,.23,.013,.013,'y',brass);
      round(vermilion,tx,y-.57,tz,.032,.13,.032)
    }
    const halo=new T.Sprite(new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));halo.position.set(x,y,z);halo.scale.set(1.85,1.85,1);group.add(halo);
    const light=new T.PointLight(0xffa355,intensity,8.8,2);light.position.set(x,y-.05,z+.03);group.add(light);
  }
  lantern(-4.76,2.18,-3.37,17);lantern(3.88,2.25,.51,24);
  // Mortised storage chests, worn brass corner straps and low feet fill the perimeter.
  function chest(x,y,z,w,h,d){
    box(boards,x,y+h*.5,z,w,h,d);box(beams,x,y+h+.03,z,w+.06,.09,d+.055);
    for(let row=1;row<4;row++)box(trim,x,y+h*row*.24,z+d*.501,w,.012,.006);
    for(const s of [-1,1]){
      const lx=x+s*(w*.5-.105);box(oxidized,lx,y+h*.5,z+d*.5+.015,.075,h+.07,.035);box(oxidized,lx,y+h+.078,z,.075,.013,d+.065);
      for(const edge of [-1,1]){
        box(nearBlack,lx,y-.03,z+edge*(d*.5-.08),.13,.08,.12);
        for(const v of [.1,.85])put('sphere',brass,lx,y+v*h,z+edge*(d*.5+.04),.035,.035,.015);
      }
    }
    box(brass,x,y+h*.7,z+d*.5+.024,.10,h*.38,.04);
  }
  chest(-5.66,-1.73,-3.67,1.13,.53,.74);chest(-5.77,-1.10,-3.7,.91,.37,.56);
  chest(5.71,-1.73,-3.94,1.08,.47,.69);chest(5.75,-1.16,-3.96,.92,.41,.61);
  for(const [mat,byShape] of batches)for(const [shape,transforms] of byShape){
    const m=new T.InstancedMesh(shapes[shape],mat,transforms.length);transforms.forEach((matrix,i)=>m.setMatrixAt(i,matrix));m.instanceMatrix.needsUpdate=true;
    m.castShadow=shape==='box'||shape==='column';m.receiveShadow=true;group.add(m);
  }
  group.scale.z=1.46;group.position.z=-.53;
  return group;
}
