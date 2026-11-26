import * as T from './vendor/three.module.js';

// Each quad is an orthographic portrait of the original model in world space.
// Keep its capture orientation when the reader moves, so it stays on its mount.
export async function installDistantArt(scene, artworks, home) {
  const metadataURL = new URL('./textures/art-views.json', import.meta.url);
  const atlasURL = new URL('./textures/art-views.webp', import.meta.url);
  const response = await fetch(metadataURL);
  if (!response.ok) throw new Error('Could not load the artifact portraits');
  const views = await response.json();
  if (views.length !== artworks.length || views.length !== 8) {
    throw new Error('The portrait atlas must contain the eight catalogue pieces');
  }
  const atlas = await new T.TextureLoader().loadAsync(atlasURL.href);
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.minFilter = T.LinearFilter; // Keep neighboring cells separate at small sizes.
  atlas.magFilter = T.LinearFilter;
  atlas.generateMipmaps = false;
  const {width, height} = atlas.image;
  const geometry = new T.BufferGeometry();
  const positions = [], uv = [];
  const center = new T.Vector3(), point = new T.Vector3(), orientation = new T.Quaternion();
  const origin = home?.isVector3 ? home : new T.Vector3(...(home || [0, 0, 0]));
  const order = [];
  for (const [i, view] of views.entries()) {
    center.fromArray(view.center);
    orientation.fromArray(view.quaternion).normalize();
    const [w, h] = view.size;
    for (const [u, v] of [[0,0],[1,0],[1,1],[0,1]]) {
      point.set((u-.5)*w, (v-.5)*h, 0).applyQuaternion(orientation).add(center);
      positions.push(point.x, point.y, point.z);
      // WebP rows are stored top-to-bottom. The loader flips the image for GL.
      const cellWidth = width/4, cellHeight = height/2;
      uv.push(((i%4)*cellWidth+.5+u*(cellWidth-1))/width,
              (height-(Math.floor(i/4)+1)*cellHeight+.5+v*(cellHeight-1))/height);
    }
    order.push({id:i, distance:center.distanceToSquared(origin)});
  }
  order.sort((a,b)=>b.distance-a.distance);
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv,2));
  const indices = new T.Uint16BufferAttribute(new Uint16Array(views.length*6),1);
  indices.setUsage(T.DynamicDrawUsage);
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();

  const material = new T.MeshBasicMaterial({
    map:atlas, transparent:true, alphaTest:.06, depthWrite:true,
    side:T.DoubleSide, forceSinglePass:true, fog:false, toneMapped:false
  });
  const portraits = new T.Mesh(geometry,material);
  portraits.name = '库藏远景图集';
  portraits.castShadow = false; portraits.receiveShadow = false;
  // The picker always intersects the real, already-tagged meshes. Invisible
  // groups do not participate in rasterization or shadow passes in r160.
  portraits.raycast = () => {};
  scene.add(portraits);

  let selected = -1;
  function focus(id = null) {
    if (id === selected) return;
    selected = id;
    artworks.forEach((model,i)=>{model.visible = i === id});
    let offset = 0;
    for (const {id:piece} of order) {
      if (piece === id) continue;
      const vertex = piece*4;
      indices.array.set([vertex,vertex+1,vertex+2,vertex,vertex+2,vertex+3],offset);
      offset+=6;
    }
    indices.needsUpdate = true;
    geometry.setDrawRange(0,offset);
  }
  focus(null);
  return focus;
}
