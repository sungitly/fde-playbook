const entryFiles = [
  'index.html', '404.html', 'style.css', 'workbench.css', 'chart-previews.css', 'cases.css', 'motion.css',
  'app.js', 'workbench-data.js', 'workbench.js', 'chart-previews.js', 'catalog.js'
];
const armory = [
  'index.html', 'hall.css', 'ui.js', 'models.js', 'scene.js', 'room.js',
  'vendor/three.module.js', 'vendor/LICENSE',
  ...['0', '1', '2', '3', '4', '5', '6', '7', 'route', 'fan-open'].map(name => 'stills/' + name + '.jpg')
];
const faces = ['hall', 'east', 'west', 'floor', 'roof', 'door'];
const viewpoints = ['front-middle', 'middle', 'rear', 'east-aisle', 'west-aisle'];
const nightVault = [
  'index.html', 'vault.css', 'threshold.webp', 'vendor/three.module.js', 'vendor/LICENSE',
  ...['architecture', 'artifacts', 'batches', 'coordinates', 'dressing', 'fan-cache', 'impostors',
    'patina', 'projection', 'racks', 'room', 'stores', 'vault-scene', 'vault', 'walk-proxy', 'world'].map(name => name + '.js'),
  ...faces.flatMap(face => ['panorama/' + face + '.webp', 'walk-views/home/' + face + '.png']),
  ...viewpoints.flatMap(view => faces.flatMap(face => ['webp', 'png'].map(ext => 'walk-views/' + view + '/' + face + '.' + ext))),
  ...['stone_floor', 'dark_wood', 'medieval_blocks_03'].flatMap(material =>
    ['arm', 'diff', 'nor_gl'].map(layer => 'textures/' + material + '_' + layer + '.webp')),
  ...['art-views.json', 'art-views.webp', 'patina-depth.png', 'patina-projection.webp',
    'threshold-patina.webp'].map(name => 'textures/' + name)
];

// Relative to the repository root, shared by the Pages exporter and both local builds.
export const siteFiles = [
  ...entryFiles.map(name => 'playbook/' + name),
  ...armory.map(name => 'playbook/armory/' + name),
  ...nightVault.map(name => 'playbook/night-vault/' + name)
];
