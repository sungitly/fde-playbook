import * as T from './vendor/three.module.js';

// Cache already shaded color and depth at the inspection camera. Rebuild the
// default framebuffer with an ordinary Three.js draw on every animation frame:
// browsers are allowed to discard its contents after presenting the last one.
export function createFanCache(renderer, world) {
  const {scene,fanModel}=world, gl=renderer.getContext();
  const moving=new Set();fanModel?.traverse(o=>moving.add(o));
  const foreground=[],staticObjects=[];
  scene.traverse(o=>{
    if(!(o.isMesh||o.isLine||o.isPoints||o.isSprite))return;
    const materials=Array.isArray(o.material)?o.material:[o.material];
    const dynamic=moving.has(o)||materials.some(m=>m.transparent||m.transmission>0);
    (dynamic?foreground:staticObjects).push(o);
  });
  let disabled=!fanModel||!renderer.capabilities.isWebGL2||gl.getContextAttributes()?.antialias;
  let target=null,valid=false;
  const view=new Float64Array(16),proj=new Float64Array(16);
  const uniforms={cachedColor:{value:null},cachedDepth:{value:null}};
  const restorePass=new T.Scene(),camera2D=new T.Camera();
  const tri=new T.BufferGeometry();
  tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const material=new T.RawShaderMaterial({
    glslVersion:T.GLSL3,uniforms,toneMapped:false,
    depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth,
    vertexShader:`in vec3 position;
      void main(){gl_Position=vec4(position,1.0);}`,
    fragmentShader:`precision highp float;
      uniform sampler2D cachedColor;
      uniform highp sampler2D cachedDepth;
      out vec4 color;
      void main(){
        ivec2 pixel=ivec2(gl_FragCoord.xy);
        color=texelFetch(cachedColor,pixel,0);
        gl_FragDepth=texelFetch(cachedDepth,pixel,0).r;
      }`
  });
  const screen=new T.Mesh(tri,material);screen.frustumCulled=false;restorePass.add(screen);
  function allocate(width,height){
    if(target)target.dispose();
    const bits=gl.getParameter(gl.DEPTH_BITS),stencil=gl.getParameter(gl.STENCIL_BITS)>0;
    if(!bits)throw Error('The inspection cache requires a depth buffer');
    const type=stencil?T.UnsignedInt248Type:bits===16?T.UnsignedShortType:bits===32?T.FloatType:T.UnsignedIntType;
    const depth=new T.DepthTexture(width,height,type);
    if(stencil)depth.format=T.DepthStencilFormat;
    target=new T.WebGLRenderTarget(width,height,{
      minFilter:T.NearestFilter,magFilter:T.NearestFilter,
      generateMipmaps:false,depthBuffer:true,stencilBuffer:stencil,depthTexture:depth
    });
    // Shift only the display-referred bytes already written by the full PBR pass.
    target.texture.colorSpace=T.NoColorSpace;
    uniforms.cachedColor.value=target.texture;uniforms.cachedDepth.value=target.depthTexture;
    valid=false;
  }
  function excluding(list,draw){
    const masks=list.map(o=>o.layers.mask);list.forEach(o=>o.layers.mask=0);
    try{draw()}finally{list.forEach((o,i)=>o.layers.mask=masks[i])}
  }
  function remember(){
    // Three allocates compatible sampling textures and binds the destination.
    renderer.setRenderTarget(target);
    try{
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
      gl.blitFramebuffer(0,0,target.width,target.height,0,0,target.width,target.height,
        gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
      if(gl.getError()!==gl.NO_ERROR)throw Error('Cannot copy the canvas color/depth format');
    }finally{renderer.setRenderTarget(null)}
  }
  function draw(camera){
    if(disabled||renderer.getRenderTarget()||renderer.getScissorTest()||gl.isContextLost()){
      renderer.render(scene,camera);return;
    }
    try{
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      if(!target||target.width!==w||target.height!==h)allocate(w,h);
      camera.updateMatrixWorld();
      const matrix=camera.matrixWorldInverse.elements,projection=camera.projectionMatrix.elements;
      const changed=matrix.some((v,i)=>Math.abs(v-view[i])>1e-8)||projection.some((v,i)=>Math.abs(v-proj[i])>1e-8);
      if(!valid||changed||renderer.shadowMap.needsUpdate||renderer.shadowMap.autoUpdate){
        excluding(foreground,()=>renderer.render(scene,camera));remember();
        view.set(matrix);proj.set(projection);valid=true;
      }
      renderer.render(restorePass,camera2D);
      const previousClear=renderer.autoClear,background=scene.background;
      renderer.autoClear=false;scene.background=null;
      try{excluding(staticObjects,()=>renderer.render(scene,camera))}
      finally{renderer.autoClear=previousClear;scene.background=background}
    }catch(error){
      renderer.setRenderTarget(null);disabled=true;target?.dispose();target=null;
      console.warn('Fan cache unavailable; using full scene.',error);renderer.render(scene,camera);
    }
  }
  return {draw,invalidate(){valid=false},dispose(){
    disabled=true;target?.dispose();target=null;tri.dispose();material.dispose();
  }};
}
