const palette = {
  frameworks: '#91d8ab', ui: '#eadfcb', motion: '#ef8569', charts: '#78c9d5', cases: '#b7a6d9'
};
const places = {
  frameworks: [-2.55, 1.34, -.29], ui: [-2.35, -1.68, -.17], motion: [.56, -1.8, -.19],
  charts: [3.02, -.49, -.32], cases: [.71, 1.65, -.24]
};

function buildStudio(T, host) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.17;
  const scene = new T.Scene();
  scene.background = new T.Color(0x1f272a);
  scene.fog = new T.FogExp2(0x21282b, .015);
  const camera = new T.OrthographicCamera(-6, 6, 3, -3, .1, 80);
  const textures = new Set();
  const geometries = new Map();
  const materials = new Set();
  const models = {};
  const parts = new T.Group();
  scene.add(parts);
  function material(color, metalness = .18, roughness = .4, options = {}) {
    const m = new T.MeshStandardMaterial({ color, metalness, roughness, ...options });
    materials.add(m);
    return m;
  }
  const obsidian = material('#242c30', .47);
  const graphite = material('#384549', .45);
  const brightMetal = material('#bec9c7', .79, .27);
  const brass = material('#bf9c68', .64, .29);
  const mint = material('#91d8ab', .34, .33);
  const mintEdge = material('#c2eed4', .23, .29);
  const ceramic = material('#eadfcb', .22, .33);
  const paper = material('#d6d7cb', .06, .65);
  const coral = material('#ef8569', .4, .29);
  const violet = material('#ac99d3', .34, .37);
  const darkViolet = material('#736489', .37);
  const ice = material('#78c9d5', .29);
  function canvasTexture(width, height, draw) {
    const image = document.createElement('canvas');
    image.width = width;
    image.height = height;
    draw(image.getContext('2d'), width, height);
    const tex = new T.CanvasTexture(image);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    textures.add(tex);
    return tex;
  }
  // A pair of large studio softboxes gives the anodised edges a readable reflection.
  const lightMap = canvasTexture(256, 128, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#6e858b');
    sky.addColorStop(.53, '#3f494d');
    sky.addColorStop(1, '#192325');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    for (const [x, y, rw, rh, color] of [[19, 27, 69, 11, '#fff4dc'], [160, 36, 56, 20, '#d7f8ff'], [115, 59, 30, 3, '#ebd9b7']]) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, rw, rh);
    }
  });
  lightMap.mapping = T.EquirectangularReflectionMapping;
  scene.environment = lightMap;
  const sky = new T.HemisphereLight(0xe0eff4, 0x80756c, 1.03);
  const key = new T.DirectionalLight(0xfff0d8, 2.65);
  key.position.set(-3.25, 9, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left:-7, right:7, top:7, bottom:-7, near:.2, far:22 });
  key.shadow.radius = 9;
  key.shadow.blurSamples = 8;
  key.shadow.bias = -.00035;
  key.shadow.normalBias = .016;
  const rim = new T.DirectionalLight(0xd4edff, 1.4);
  rim.position.set(4, 5, -5);
  const pool = new T.SpotLight(0xf5f2dc, 85, 15, .94, 1, 2);
  pool.position.set(-2.7, 5.7, .7);
  scene.add(sky, key, rim, pool);

  function mesh(parent, geometry, mat, x, y, z) {
    const object = new T.Mesh(geometry, mat);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  function shared(id, create) {
    if (!geometries.has(id)) geometries.set(id, create());
    return geometries.get(id);
  }
  function panel(parent, w, h, d, x, y, z, mat, radius=.055) {
    const r = Math.min(radius, w*.22, h*.22, d*.42);
    const id = [w,h,d,r].join('/');
    const geometry = shared(id, () => {
      const b = r*.38;
      const s = new T.Shape();
      const l = -w/2+b, rt = w/2-b, low = -h/2+b, high = h/2-b, q = r-b;
      s.moveTo(l+q,low); s.lineTo(rt-q,low); s.quadraticCurveTo(rt,low,rt,low+q);
      s.lineTo(rt,high-q); s.quadraticCurveTo(rt,high,rt-q,high);
      s.lineTo(l+q,high); s.quadraticCurveTo(l,high,l,high-q);
      s.lineTo(l,low+q); s.quadraticCurveTo(l,low,l+q,low);
      const g = new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:3});
      return g.translate(0,0,-d/2+b);
    });
    return mesh(parent,geometry,mat,x,y,z);
  }
  function slab(parent, w, h, d, x, y, z, mat, radius) {
    const o = panel(parent,w,d,h,x,y,z,mat,radius);
    o.rotation.x = -Math.PI/2;
    return o;
  }
  function cylinder(parent, r, h, x, y, z, mat, sides=16) {
    return mesh(parent,shared('c'+[r,h,sides],()=>new T.CylinderGeometry(r,r,h,sides)),mat,x,y,z);
  }
  function display(parent, texture, w, h, x, y, z) {
    const m = material('#ffffff', .02, .5, { map:texture });
    const o = mesh(parent,shared('f'+[w,h],()=>new T.PlaneGeometry(w,h)),m,x,y,z);
    o.castShadow = false;
    return o;
  }
  // Single tiled workmat. The small crosses and metric rules are physically printed on it.
  const matTex = canvasTexture(512, 512, (ctx,w,h) => {
    const im = ctx.createImageData(w,h);
    let seed = 1591;
    for (let i=0;i<im.data.length;i+=4) {
      seed = (Math.imul(seed,1664525)+1013904223)>>>0;
      const n = seed%7-3;
      im.data[i]=43+n; im.data[i+1]=51+n; im.data[i+2]=53+n; im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);
    for (let u=0;u<w;u+=64) for (let v=0;v<h;v+=64) {
      ctx.fillStyle='rgba(171,202,196,.12)';
      ctx.fillRect(u-3,v,7,1); ctx.fillRect(u,v-3,1,7);
    }
  });
  matTex.wrapS = matTex.wrapT = T.RepeatWrapping;
  matTex.repeat.set(12,12);
  const floor = mesh(scene,shared('floor',()=>new T.PlaneGeometry(80,80)),material('#a0aaac', .14, .77,{map:matTex}),0,-.025,0);
  floor.rotation.x = -Math.PI/2;
  floor.castShadow = false;
  function model(id) {
    const p = new T.Group();
    const [x,z,yaw] = places[id];
    p.position.set(x,0,z); p.rotation.y = yaw;
    p.userData.category = id;
    parts.add(p);
    models[id] = p;
    return p;
  }
  function group(parent,x,y,z) {
    const g = new T.Group();
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  function drawCircuit(ctx,w,h) {
    ctx.fillStyle='#79b498';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#53977b';ctx.lineWidth=3;
    for(let i=0;i<8;i++) {
      const x=28+i*20;
      ctx.beginPath(); ctx.moveTo(x,h-18);ctx.lineTo(x,h*.72);ctx.lineTo(x+25,h*.72-25);ctx.lineTo(x+25,h*.59);ctx.stroke();
    }
    for(let i=0;i<8;i++) {
      const y=22+i*20;
      ctx.beginPath();ctx.moveTo(w-15,y);ctx.lineTo(w*.75,y);ctx.lineTo(w*.75-21,y+21);ctx.lineTo(w*.63,y+21);ctx.stroke();
    }
    ctx.fillStyle='#d4e7cb';
    for(const x of [17,w-17]) for(const y of [17,h-17]) {ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle='#366955';
    for(let i=0;i<10;i++)ctx.fillRect(16+i*13,20,7,13);
  }
  const frameworks = model('frameworks');
  const boardTex = canvasTexture(384,288,drawCircuit);
  for(const [index,y] of [.18,.49,.81].entries()){
    const board = group(frameworks,0,y,0);
    board.rotation.y=(index-1)*.08;
    slab(board,2.13,.135,1.52,0,0,0,index===2?mint:graphite,.14);
    const print = display(board,boardTex,1.98,1.37,0,.071,0);
    print.rotation.x=-Math.PI/2;
    if(index<2) for(const x of [-.82,.82]) for(const z of [-.54,.54])cylinder(board,.054,.18,x,.158,z,brass);
  }
  slab(frameworks,.88,.105,.7,-.03,.94,-.02,obsidian,.08);
  slab(frameworks,.67,.05,.51,-.03,1.012,-.02,brightMetal,.05);
  for(let i=0;i<6;i++)for(const sign of [-1,1])slab(frameworks,.061,.035,.13,-.34+i*.12,.914,sign*.38,brass);
  for(let i=0;i<4;i++)slab(frameworks,.17,.063,.12,-.77+i*.2,.912,-.55,mintEdge,.03);

  const ui = model('ui');
  slab(ui,1.65,.1,.96,0,.09,.01,graphite,.1);
  panel(ui,.29,.52,.16,0,.37,0,brightMetal);
  const monitor=group(ui,0,1.23,0);
  monitor.rotation.x=-.15;
  panel(monitor,2.45,1.53,.17,0,0,0,ceramic,.118);
  panel(monitor,2.28,1.36,.034,0,0,.095,obsidian,.039);
  const screenTex = canvasTexture(640,376,(ctx,w,h) => {
    ctx.fillStyle='#26383b';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#33494c';ctx.fillRect(0,0,105,h);
    ctx.fillStyle='#eadfc9';ctx.fillRect(16,20,19,19);
    ctx.fillStyle='#a8c2bc';ctx.fillRect(43,24,45,8);
    for(let i=0;i<5;i++){ctx.fillStyle=i===0?'#718984':'#496164';ctx.fillRect(12,70+i*37,78,21);}
    ctx.fillStyle='#e9e7d3';ctx.fillRect(129,28,153,11);
    ctx.fillStyle='#93aba6';ctx.fillRect(129,49,104,5);
    ctx.fillStyle='#c4cda9';ctx.fillRect(534,26,75,21);
    for(let i=0;i<3;i++) {
      const x=130+i*164;ctx.fillStyle=i===0?'#94b5a7':'#40575a';ctx.fillRect(x,84,145,72);
      ctx.fillStyle=i===0?'#36534c':'#a6b7af';ctx.fillRect(x+12,98,58,5);ctx.fillRect(x+12,117,40+i*7,17);
    }
    ctx.fillStyle='#34494d';ctx.fillRect(130,184,293,163);ctx.fillRect(439,184,167,163);
    for(let i=0;i<4;i++){
      ctx.fillStyle='#456064';ctx.fillRect(145,215+i*33,259,2);
      ctx.fillStyle='#799690';ctx.fillRect(455,210+i*33,117-i*13,5);
    }
    ctx.lineWidth=7;ctx.strokeStyle='#dfb895';ctx.beginPath();
    [[147,319],[184,292],[216,300],[245,271],[277,282],[315,242],[346,258],[398,223]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  });
  display(monitor,screenTex,2.2,1.282,0,0,.113);

  const motion=model('motion');
  const filmTex=canvasTexture(1024,192,(ctx,w,h)=>{
    ctx.fillStyle='#ed846b';ctx.fillRect(0,0,w,h);
    for(let i=0;i<24;i++){
      const x=8+i*42.65;
      ctx.fillStyle='#713d3d';ctx.fillRect(x,11,13,8);ctx.fillRect(x,h-19,13,8);
    }
    for(let i=0;i<8;i++){
      const x=7+i*128;
      ctx.fillStyle=i%2?'#e97763':'#f29779';ctx.fillRect(x,32,114,h-64);
      ctx.strokeStyle='#f8ba95';ctx.lineWidth=3;ctx.strokeRect(x+1,32,113,h-64);
      ctx.fillStyle='#f5ac87';ctx.beginPath();ctx.arc(x+29+i*6,83,13+i*2,0,Math.PI*2);ctx.fill();
    }
  });
  const filmMat=material('#ffffff',.26,.34,{map:filmTex,side:T.DoubleSide});
  const pos=[],uv=[],idx=[];
  const count=76;
  for(let i=0;i<=count;i++){
    const t=i/count,a=t*2*Math.PI;
    const x=-1.29+2.58*t+1.07*Math.sin(a);
    const y=.19+.8*(1-Math.cos(a));
    const z=-.64+1.23*t;
    for(const sign of [-1,1]){
      pos.push(x,y+sign*.095,z+sign*.335);
      uv.push(t,(sign+1)/2);
    }
    if(i<count){const s=i*2;idx.push(s,s+1,s+2,s+1,s+3,s+2);}
  }
  const ribbon=new T.BufferGeometry();
  ribbon.setAttribute('position',new T.Float32BufferAttribute(pos,3));ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  ribbon.setIndex(idx);ribbon.computeVertexNormals();geometries.set('ribbon',ribbon);
  mesh(motion,ribbon,filmMat,0,0,0);
  for(const sign of [-1,1]){
    const points=[];
    for(let i=0;i<=count;i++){
      const j=(i*2+(sign>0?1:0))*3;
      points.push(new T.Vector3(pos[j],pos[j+1],pos[j+2]));
    }
    mesh(motion,shared('film-edge'+sign,()=>new T.TubeGeometry(new T.CatmullRomCurve3(points),count,.017,5,false)),coral,0,0,0);
  }

  const charts=model('charts');
  slab(charts,2.32,.11,1.05,0,.09,0,graphite,.12);
  // Aggregate the gallery's 100 task routes by each adjacent pair of stages.
  const connections = [
    [[0,0,35],[0,1,17],[1,0,15],[1,1,15],[2,0,4],[2,1,14]],
    [[0,0,36],[0,1,18],[1,0,28],[1,2,18]]
  ];
  const stages = [[52,30,18],[54,46],[64,18,18]];
  const scale=.0082, gap=.29, columns=[-.99,0,.99];
  const nodes=stages.map((stage,col)=>{
    let top=1.04+(100*scale+(stage.length-1)*gap)/2+(col===1?.075:0);
    return stage.map((amount,row)=>{
      const height=amount*scale, y=top-height/2, x=columns[col];
      const nodeMaterial=col===1?ice:material(row===0?'#a3e1dd':row===1?'#77b9c9':'#7498b0',.39,.31);
      panel(charts,.103,height,.14,x,y,-.005,nodeMaterial,.023);
      const node={top,incoming:top,outgoing:top};
      top-=height+gap;
      return node;
    });
  });
  // Each ribbon has a solid edge and occupies a separate depth where flows cross.
  const streams=['#64b7c2','#4b95a6','#70a0b4'].map(c=>material(c,.46,.31));
  connections.forEach((links,col)=>links.forEach(([from,to,amount],i)=>{
    const a=nodes[col][from],b=nodes[col+1][to],h=amount*scale;
    const x=columns[col]+.046, end=columns[col+1]-.046, mid=(x+end)/2;
    const ay=a.outgoing, by=b.incoming;
    const flow=new T.Shape();
    flow.moveTo(x,ay);flow.bezierCurveTo(mid,ay,mid,by,end,by);
    flow.lineTo(end,by-h);flow.bezierCurveTo(mid,by-h,mid,ay-h,x,ay-h);flow.closePath();
    const geom=new T.ExtrudeGeometry(flow,{depth:.034,bevelEnabled:true,bevelThickness:.005,bevelSize:.004,bevelSegments:1,curveSegments:16});
    geometries.set('stream'+col+'-'+i,geom);
    mesh(charts,geom,streams[from],0,0,-.025+i*.009);
    a.outgoing-=h;b.incoming-=h;
  }));
  for(const [col,x] of columns.entries()){
    const foot=nodes[col].at(-1).top-stages[col].at(-1)*scale;
    const stem=foot-.145;
    cylinder(charts,.023,stem,x,stem/2+.145,-.006,brightMetal,12);
    slab(charts,.22,.035,.26,x,.155,0,brightMetal,.012);
  }
  const cases=model('cases');
  const fileBody=group(cases,0,.06,0);
  // Slim rigid portfolio with a folded spine, dividers and stepped document tabs.
  slab(fileBody,2.02,.12,.87,0,.04,0,darkViolet,.075);
  for(let i=0;i<3;i++){
    const leaf=group(fileBody,0,.67+i*.07,-.23+i*.105);
    leaf.rotation.x=-.17+i*.12;
    panel(leaf,1.86,1.05,.065,0,0,0,i===0?darkViolet:paper,.055);
    panel(leaf,.5,.16,.06,-.61+i*.59,.53,0,i===0?violet:ceramic,.048);
    if(i===2)for(let j=0;j<3;j++)panel(leaf,.65-j*.13,.02,.01,-.35,.38-j*.11,.038,graphite,.003);
  }
  const cover=group(fileBody,0,.57,.37);
  cover.rotation.x=.21;
  panel(cover,2.05,.99,.105,0,0,0,violet,.085);
  panel(cover,.57,.21,.026,-.49,.12,.061,ceramic,.025);
  panel(cover,.32,.025,.012,-.53,.12,.079,darkViolet,.003);
  for(let i=0;i<3;i++)panel(cover,.035,.095,.016,.6+i*.07,-.26,.061,darkViolet,.004);

  const shadowTex=canvasTexture(128,128,(ctx,w,h)=>{
    const grad=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    grad.addColorStop(0,'rgba(0,0,0,.95)');grad.addColorStop(.52,'rgba(0,0,0,.69)');grad.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  });
  const contact=new T.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:.55,depthWrite:false});
  materials.add(contact);
  for(const [id,[x,z,yaw]] of Object.entries(places)){
    const holder=group(scene,x,-.012,z);holder.rotation.y=yaw;
    const shade=mesh(holder,shared('contact',()=>new T.PlaneGeometry(1,1)),contact,0,0,0);
    shade.rotation.x=-Math.PI/2;shade.scale.set(id==='motion'?3.0:2.9,id==='frameworks'?2.3:1.9,1);
    shade.castShadow=false;shade.receiveShadow=false;
  }
  const led=material('#a6fac9',.05,.38,{emissive:'#68deb0',emissiveIntensity:.77});
  for(let i=0;i<3;i++)slab(frameworks,.07,.018,.045,.52+i*.13,.887,.50,led,.009);
  const selectionMat=material('#91d8ab',.12,.55,{emissive:'#91d8ab',emissiveIntensity:.34});
  const marker = new T.Group();
  scene.add(marker);
  // Four registration corners leave each silhouette clear when selected.
  for(const x of [-1,1])for(const z of [-1,1]){
    slab(marker,.31,.013,.023,x*1.08,.014,z*.85,selectionMat,.004).castShadow=false;
    slab(marker,.023,.013,.2,x*1.225,.014,z*.762,selectionMat,.004).castShadow=false;
  }
  const raycaster=new T.Raycaster();
  const pointer=new T.Vector2();
  const pivot=new T.Vector3(0,.55,0);
  const baseAngle=.14;
  let aspect=1.75,stageHeight=5.85;
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return false;
    aspect=w/h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
    renderer.setSize(w,h,false);
    stageHeight=Math.max(5.37,10.27/aspect);
    camera.top=stageHeight/2;camera.bottom=-camera.top;
    camera.right=stageHeight*aspect/2;camera.left=-camera.right;
    camera.updateProjectionMatrix();
    return true;
  }
  function draw(active,lift,angle,atX,atZ){
    for(const [key,model] of Object.entries(models))model.position.y=key===active?lift:0;
    const current=models[active];
    marker.position.set(current.position.x,.003,current.position.z);
    marker.rotation.y=current.rotation.y;
    selectionMat.color.set(palette[active]);selectionMat.emissive.set(palette[active]);
    pivot.set(atX,.86,atZ);
    const az=baseAngle+angle, radius=13;
    camera.position.set(pivot.x+Math.sin(az)*radius,pivot.y+8.7,pivot.z+Math.cos(az)*radius);
    camera.lookAt(pivot);
    renderer.render(scene,camera);
  }
  function pick(clientX,clientY){
    const r=canvas.getBoundingClientRect();
    pointer.set((clientX-r.left)/r.width*2-1,1-(clientY-r.top)/r.height*2);
    raycaster.setFromCamera(pointer,camera);
    let object=raycaster.intersectObjects(parts.children,true)[0]?.object;
    while(object&&!object.userData.category)object=object.parent;
    return object?.userData.category;
  }
  function dispose(){
    for(const tex of textures)tex.dispose();
    for(const geo of geometries.values())geo.dispose();
    for(const mat of materials)mat.dispose();
    key.shadow.dispose();
    scene.environment=null;
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
  return {canvas,resize,draw,pick,dispose};
}

export function mountHomeScene(host, {active='frameworks',onSelect,onOpen}={}) {
  if(!Object.hasOwn(palette,active))active='frameworks';
  host.classList.add('home-scene');
  host.dataset.sceneState='loading';
  host.dataset.sceneActive=active;
  const events=new AbortController();
  const {signal}=events;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(pointer:fine)');
  let studio,loading=false,visible=false,destroyed=false,frame=0,lastTime=0,drag=null;
  let angle=0,goalAngle=0,atX=0,atZ=0,lift=0;
  function animate(time) {
    frame=0;
    if(!studio||destroyed||!visible||document.hidden)return;
    const speed=reduced.matches?1:1-Math.exp(-Math.min(50,Math.max(10,time-lastTime))/84);
    lastTime=time;
    const [x,z]=places[active];
    // Keep all models in view. The tracked object lifts and the camera shifts slightly.
    const targetX=reduced.matches?0:x*.045,targetZ=reduced.matches?0:z*.045,targetLift=.10;
    angle+=(goalAngle-angle)*speed;
    atX+=(targetX-atX)*speed;atZ+=(targetZ-atZ)*speed;lift+=(targetLift-lift)*speed;
    studio.draw(active,lift,angle,atX,atZ);
    host.dataset.sceneState='ready';
    if(Math.abs(angle-goalAngle)+Math.abs(atX-targetX)+Math.abs(atZ-targetZ)+Math.abs(lift-targetLift)>.0015)requestDraw();
  }
  function requestDraw(){
    if(!frame&&studio&&visible&&!document.hidden)frame=requestAnimationFrame(animate);
  }
  function setActive(key){
    if(!Object.hasOwn(palette,key)||destroyed||active===key)return;
    active=key;
    host.dataset.sceneActive=key;
    lift=0;
    requestDraw();
  }
  function fallback(){
    if(destroyed)return;
    cancelAnimationFrame(frame);frame=0;
    host.dataset.sceneState='fallback';
    host.removeAttribute('data-hovering');
    if(studio){const prev=studio;studio=null;prev.dispose();}
  }
  async function start(){
    if(studio||loading||destroyed||host.dataset.sceneState==='fallback')return;
    loading=true;
    try {
      const three=await import('./vendor/three/three.module.js');
      if(destroyed)return;
      studio=buildStudio(three,host);
      studio.canvas.addEventListener('webglcontextlost',fallback,{once:true,signal});
      studio.resize();
      requestDraw();
    } catch {
      fallback();
      host.querySelector('canvas')?.remove();
    } finally {
      loading=false;
    }
  }
  const inView=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible){start();requestDraw();}
    else {cancelAnimationFrame(frame);frame=0;}
  },{rootMargin:'100px'});
  inView.observe(host);
  const resize=new ResizeObserver(()=>{if(studio?.resize())requestDraw();});
  resize.observe(host);
  document.addEventListener('visibilitychange',requestDraw,{signal});
  reduced.addEventListener('change',()=>{goalAngle=0;requestDraw();},{signal});
  host.addEventListener('pointerdown',e=>{
    if(!studio||!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,initial:goalAngle,moved:false};
  },{signal});
  host.addEventListener('pointermove',e=>{
    if(!studio||!e.isPrimary)return;
    if(drag){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&Math.max(Math.abs(dx),Math.abs(dy))<6)return;
      if(!drag.moved&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}
      if(!drag.moved){drag.moved=true;host.setPointerCapture(e.pointerId);host.dataset.dragging='true';}
      if(!reduced.matches){goalAngle=Math.max(-.34,Math.min(.34,drag.initial-dx/host.clientWidth*1.3));requestDraw();}
      return;
    }
    if(fine.matches)host.dataset.hovering=String(Boolean(studio.pick(e.clientX,e.clientY)));
  },{signal});
  function release(){
    if(drag&&host.hasPointerCapture(drag.id))host.releasePointerCapture(drag.id);
    drag=null;
    host.removeAttribute('data-dragging');
  }
  host.addEventListener('pointerup',e=>{
    if(!studio||drag?.id!==e.pointerId)return;
    const tapped=!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8;
    release();
    if(tapped){const key=studio.pick(e.clientX,e.clientY);if(key){setActive(key);onSelect?.(key);}}
  },{signal});
  host.addEventListener('pointercancel',release,{signal});
  host.addEventListener('pointerleave',()=>{host.removeAttribute('data-hovering');if(drag&&!drag.moved)release();},{signal});
  host.addEventListener('dblclick',e=>{const key=studio?.pick(e.clientX,e.clientY);if(key)onOpen?.(key);},{signal});
  return {
    setActive,
    destroy(){
      if(destroyed)return;
      destroyed=true;
      cancelAnimationFrame(frame);release();events.abort();resize.disconnect();inView.disconnect();
      studio?.dispose();studio=null;
      for(const name of ['data-scene-state','data-scene-active','data-hovering','data-dragging'])host.removeAttribute(name);
    }
  };
}
