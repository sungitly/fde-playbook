import { readFileSync } from 'node:fs';

const charts = JSON.parse(readFileSync(new URL('../playbook/content/charts.json', import.meta.url), 'utf8'));
const chartPlates = charts.filter(row => row.preview.type === 'plate').map(row => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.key)) throw new Error('Invalid chart key');
  return 'chart-plates/' + row.key + '.svg';
});

// Paths relative to the repository root, shared by local builds and the Pages exporter.
export const siteFiles = [
  ...chartPlates, 'index.html', '404.html', 'style.css', 'workbench.css', 'chart-previews.css', 'cases.css', 'motion.css',
  'home.css', 'home-scene.css', 'home-scene.js', 'home-scene-poster.webp', 'vendor/three/three.module.js', 'vendor/three/LICENSE',
  'app.js', 'workbench-data.js', 'workbench.js', 'chart-previews.js', 'catalog.js',
  'armory/index.html', 'night-vault/index.html'
].map(name => 'playbook/' + name);
