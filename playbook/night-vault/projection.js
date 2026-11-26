import * as T from './vendor/three.module.js';

const installed=new WeakMap();
const artifactNames=new Set(['枪','弓','剑','双钩','软鞭','铁扇','刀','戟']);
const declarations=`
varying vec3 vPatinaWorldPosition;
varying vec3 vPatinaWorldNormal;
`;
const captureVertex=`
vec4 patinaPosition = vec4(transformed, 1.0);
#ifdef USE_BATCHING
  patinaPosition = batchingMatrix * patinaPosition;
#endif
#ifdef USE_INSTANCING
  patinaPosition = instanceMatrix * patinaPosition;
#endif
vPatinaWorldPosition = (modelMatrix * patinaPosition).xyz;
// The stock normal already includes the normal matrix and Three's inverse-scale
// correction for non-uniform instance or batch transforms. Undo view rotation.
vPatinaWorldNormal = inverseTransformDirection(transformedNormal, viewMatrix);
`;
const blendFragment=`
vec3 fromCapture = vPatinaWorldPosition - uPatinaEye;
float axisDepth = -fromCapture.z;
if (axisDepth > 0.035 && axisDepth < 32.0) {
  vec2 patinaUV = 0.5 + 0.5 * fromCapture.xy / axisDepth;
  vec2 edgeDistance = min(patinaUV, 1.0 - patinaUV);
  float edgeMask = smoothstep(0.004, 0.045, min(edgeDistance.x,edgeDistance.y));
  if (edgeMask > 0.0) {
    vec2 packedDepth = texture2D(uPatinaDepth, patinaUV).rg;
    // R is the high byte, G is the low byte. The depth image is linear data.
    float storedDepth = dot(packedDepth, vec2(65280.0,255.0)) * (32.0 / 65535.0);
    vec3 fromSurface = normalize(-fromCapture);
    float incidence = dot(normalize(vPatinaWorldNormal),fromSurface);
    float facingMask = smoothstep(0.055,0.31,incidence);
    // The projected footprint grows with depth; the finite upper bound avoids
    // transferring the foreground finish onto a hidden, nearly adjacent surface.
    float tolerance = clamp(axisDepth * 0.004, 0.012, 0.050);
    float depthMask = 1.0 - smoothstep(tolerance,tolerance*2.25,abs(storedDepth-axisDepth));
    vec3 eyeDelta = cameraPosition - vPatinaWorldPosition;
    float eyeDistance = length(eyeDelta);
    float alignment = dot(eyeDelta/max(eyeDistance,0.001),fromSurface);
    float viewMask = smoothstep(0.63,0.965,alignment);
    float nearMask = mix(0.12,1.0,smoothstep(0.65,2.2,eyeDistance));
    float weight = 0.80 * edgeMask * facingMask * depthMask * viewMask * nearMask;
    // Both terms are display-referred linear RGB; output transfer happens next.
    gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(uPatinaColor,patinaUV).rgb,weight);
  }
}
`;

function staticSurface(mesh){
  if(!mesh.isMesh||mesh.isSkinnedMesh||mesh.isSprite||!mesh.geometry?.attributes?.normal)return false;
  for(let parent=mesh;parent;parent=parent.parent){
    if(parent.userData.artifact!=null||artifactNames.has(parent.name))return false;
  }
  return true;
}
function accepts(material){
  return material?.isMeshStandardMaterial&&!material.transparent&&!material.emissiveMap&&
    material.emissive.getHex()===0&&!material.userData.patinaProjection;
}
function decorate(original,uniforms){
  // A material can be shared by a shelf and by an interactive prop.
  const m=original.clone();
  m.userData.patinaProjection=true;
  const previous=original.onBeforeCompile,priorKey=original.customProgramCacheKey();
  m.customProgramCacheKey=()=>'vault-patina-v1:'+priorKey;
  m.onBeforeCompile=(shader,renderer)=>{
    previous.call(original,shader,renderer);
    const vertex='#include <project_vertex>',fragment='#include <colorspace_fragment>';
    if(!shader.vertexShader.includes(vertex)||!shader.fragmentShader.includes(fragment))return;
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader=declarations+shader.vertexShader.replace(vertex,vertex+'\n'+captureVertex);
    shader.fragmentShader=declarations+`
uniform vec3 uPatinaEye;
uniform sampler2D uPatinaColor;
uniform sampler2D uPatinaDepth;
`+shader.fragmentShader.replace(fragment,blendFragment+'\n'+fragment);
  };
  return m;
}
async function install(scene,home){
  const eye=home?.isVector3?home.clone():new T.Vector3(...home);
  const loader=new T.TextureLoader();
  const load=name=>loader.loadAsync(new URL('./textures/'+name,import.meta.url).href);
  const results=await Promise.allSettled([load('patina-projection.webp'),load('patina-depth.png')]);
  if(results.some(result=>result.status!=='fulfilled')){
    for(const result of results)if(result.status==='fulfilled')result.value.dispose();
    return false;
  }
  const [color,depth]=results.map(result=>result.value);
  color.colorSpace=T.SRGBColorSpace;
  depth.colorSpace=T.NoColorSpace;depth.generateMipmaps=false;
  depth.minFilter=depth.magFilter=T.NearestFilter;
  for(const t of [color,depth]){t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true}
  const uniforms={uPatinaEye:{value:eye},uPatinaColor:{value:color},uPatinaDepth:{value:depth}};
  const variants=new Map();
  function variant(original){
    if(!accepts(original))return original;
    if(!variants.has(original))variants.set(original,decorate(original,uniforms));
    return variants.get(original);
  }
  scene.traverse(mesh=>{
    if(!staticSurface(mesh))return;
    mesh.material=Array.isArray(mesh.material)?mesh.material.map(variant):variant(mesh.material);
  });
  if(!variants.size){color.dispose();depth.dispose();return false}
  return true;
}
// Optional single-pass finish. The ordinary PBR scene remains usable on asset
// failure. Cache simultaneous calls, and permit a later retry if the assets were absent.
export async function addProjection(scene,home){
  if(!scene?.isScene||!home)return false;
  if(installed.has(scene))return installed.get(scene);
  const result=install(scene,home).catch(()=>false);
  installed.set(scene,result);
  const ok=await result;
  if(!ok)installed.delete(scene);
  return ok;
}
