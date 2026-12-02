import { createHash } from 'node:crypto';
import { chmod, copyFile, lstat, mkdir, readFile, readdir, realpath, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteFiles } from './playbook-site-files.mjs';
import { assetSource, assetsFor, contentScript, isArchiveMedia, loadPagesContent, loadPublicContent, loadRows, usePublishedMedia } from './content-model.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const marker = '.playbook-audience';
const usage = 'node scripts/build-playbook.mjs [--audience public|internal | --target pages]';

// These published destinations replace local engineering notes that cannot travel with the site.
const internalFrameworks = ['内网工作台方案对比', '/#frameworks/compare?scenario=internal'];
const agentFrameworks = ['Agent 工作台方案对比', '/#frameworks/compare?scenario=agent'];
const uiExamples = ['查看界面样例', '/#ui'];
const localSources = new Map([
  ['../FDE-STARTERKIT-V0.1.md', ['后端 API 选型', '/#frameworks/api?scenario=internal']],
  ['../FDE-INFRA-PLAN.md', ['文件存储选型', '/#frameworks/storage?scenario=internal']],
  ['../research/framework-and-workbench-review.md', internalFrameworks],
  ['../research/admin-template-comparison.md', ['公网 SaaS 方案对比', '/#frameworks/compare?scenario=saas']],
  ['../research/agent-runtimes.md', agentFrameworks],
  ['../admin-design-atlas/README.md', uiExamples], ['../admin-design-atlas/DESIGN.md', uiExamples],
  ['../admin-design-atlas/research/references.md', uiExamples],
  ['../admin-design-atlas/src/App.tsx', ['浏览界面样例', '/#ui']],
  ['../admin-design-atlas/research/verification.md', ['浏览界面样例', '/#ui']],
  ['../research/acceptance-cases.md', agentFrameworks],
  ['../research/modern-web-guidance.md', ['Chrome 团队的 Web 实践', 'https://github.com/GoogleChrome/modern-web-guidance/tree/v1.0.2']]
]);

function publishedCatalog(text) {
  const match = text.match(/^\s*const catalog\s*=\s*(\[[\s\S]*\]);?\s*$/);
  if (!match) throw new Error('catalog.js 必须包含 JSON 格式的 catalog 数组');
  const catalog = JSON.parse(match[1]);
  for (const group of catalog) {
    for (const entry of group.entries) {
      const sources = new Map();
      for (const { label, url } of entry.sources) {
        const published = localSources.get(url);
        if (!published && !/^https:\/\//.test(url)) throw new Error('请为本地资料配置可发布的目标地址：' + url);
        const [title, href] = published || [label, url];
        sources.set(href, { label: title, url: href });
      }
      entry.sources = [...sources.values()];
    }
  }
  return 'const catalog = ' + JSON.stringify(catalog, null, 2) + ';\n';
}

async function sourceFile(path) {
  const full = join(root, path);
  if (await realpath(full) !== full || !(await stat(full)).isFile()) {
    throw new Error('构建输入必须是项目内的普通文件：' + path);
  }
  return full;
}

async function copyAsset(stage, from, to) {
  const file = await sourceFile(from);
  const target = join(stage, to);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(file, target);
}

async function copyRecords(stage, module, rows, audience, remoteMedia = false) {
  for (const name of new Set(rows.flatMap(item => assetsFor(module, item)))) {
    if (remoteMedia && isArchiveMedia(name)) continue;
    const target = join(stage, name);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(assetSource(name, audience), target);
  }
}

async function writeContent(stage, audience) {
  const cases = audience === 'internal' ? await loadRows('cases', 'private') : undefined;
  const pages = audience === 'pages';
  let content, published;
  if (pages) {
    const { readMediaManifest, publicMediaUrl, assertMediaCoverage } = await import('./playbook-media.mjs');
    const manifest = await readMediaManifest();
    const resolveMedia = name => publicMediaUrl(process.env.PLAYBOOK_MEDIA_BASE_URL, manifest, name);
    content = await loadPagesContent(resolveMedia);
    assertMediaCoverage(manifest, content);
    published = usePublishedMedia(content, resolveMedia);
  } else {
    content = await loadPublicContent({}, cases);
    published = content;
  }
  await writeFile(join(stage, 'content-data.js'), contentScript(published));
  for (const [module, rows] of Object.entries(content)) await copyRecords(stage, module, rows, 'public', pages);
  if (cases) {
    await copyRecords(stage, 'cases', cases, 'private');
    const path = join(stage, 'assets/private-cases/cases.js');
    await mkdir(dirname(path), {recursive:true});
    await writeFile(path, 'globalThis.playbookPrivateCases = ' + JSON.stringify(cases) + ';\n');
  }
}

async function checkPagesAssets(directory) {
  let count = 0;
  for (const entry of await readdir(directory, {withFileTypes:true})) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      count += await checkPagesAssets(path);
    } else {
      if ((await stat(path)).size > 25 * 1024 * 1024) throw new Error('超过 Cloudflare Pages 单文件 25 MiB 限制：' + entry.name);
      count++;
    }
  }
  return count;
}

async function writeEntryFiles(stage, audience) {
  const dataScriptTag = '<script src="workbench-data.js"></script>';
  for (const source of siteFiles) {
    const name = source.slice('playbook/'.length);
    if (name.includes('/') || !/\.(?:html|css|js)$/.test(name)) {
      await copyAsset(stage, source, name);
      continue;
    }
    let content = await readFile(await sourceFile('playbook/' + name), 'utf8');
    if (name === 'catalog.js') content = publishedCatalog(content);
    if (/\.build\.patsnap\.info\b|private-content\/|assets\/private-cases\/|["'`]\.\.\//i.test(content)) {
      throw new Error('公开文件包含内网地址或跨目录引用：' + name);
    }
    if (name === 'index.html' && audience === 'internal') {
      if (content.split(dataScriptTag).length !== 2) throw new Error('找不到唯一的 workbench-data.js 加载位置');
      content = content.replace(dataScriptTag, '<script src="assets/private-cases/cases.js"></script>\n  ' + dataScriptTag);
    }
    await writeFile(join(stage, name), content);
  }
}

async function verifyHtml(stage, page) {
  const html = await readFile(join(stage, page), 'utf8');
  const base = new URL(page, 'https://playbook.invalid/');
  for (const [, value] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const url = new URL(value, base);
    if (url.origin !== base.origin) continue;
    const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
    if (!(await stat(join(stage, path))).isFile()) throw new Error('页面引用无效：' + page + ' → ' + value);
  }
}

async function versionPublishedAssets(stage) {
  async function rewrite(owner, references) {
    const path = join(stage, owner);
    const source = await readFile(path, 'utf8');
    const base = new URL(owner, 'https://playbook.invalid/');
    const versions = new Map();
    for (const [, , value] of source.matchAll(references)) {
      const url = new URL(value, base);
      if (url.origin !== base.origin || versions.has(value)) continue;
      const bytes = await readFile(join(stage, decodeURIComponent(url.pathname)));
      url.searchParams.set('v', createHash('sha256').update(bytes).digest('hex').slice(0, 16));
      versions.set(value, value.split(/[?#]/, 1)[0] + url.search + url.hash);
    }
    await writeFile(path, source.replace(references, (match, prefix, value) =>
      versions.has(value) ? prefix + versions.get(value) : match));
  }

  // Work from the leaves up so each hash describes the final bytes a browser receives.
  const moduleImport = /(\bimport\(\s*["'])(\.[^"']+)(?=["']\s*\))/g;
  await rewrite('home-scene.js', moduleImport);
  await rewrite('home-scene.css', /(\burl\(\s*["'])(\.[^"']+)(?=["']\s*\))/g);
  await rewrite('workbench.js', moduleImport);
  await rewrite('index.html', /(<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["'])([^"']+?\.(?:css|js)(?:[?#][^"']*)?)(?=["'])/gi);
}

async function checkOutput(path, audience) {
  try {
    const info = await lstat(path);
    if (info.isDirectory() && (await readFile(join(path, marker), 'utf8')) === audience + '\n') return true;
  } catch (error) {
    if (error.code === 'ENOENT' && error.path === path) return false;
  }
  throw new Error('拒绝替换非本构建生成的目录：' + path);
}

async function build(audience) {
  await mkdir(dist, { recursive: true });
  if (await realpath(dist) !== dist) throw new Error('dist 必须是项目内的实际目录');
  const target = join(dist, audience);
  const lock = join(dist, '.building-' + audience);
  await mkdir(lock).catch(error => {
    if (error.code === 'EEXIST') throw new Error('已有同版本构建锁：' + lock);
    throw error;
  });
  const stage = join(lock, 'site');
  const previous = join(lock, 'previous');
  let needsRecovery = false;
  try {
    await mkdir(stage);
    const existing = await checkOutput(target, audience);
    await writeEntryFiles(stage, audience);
    await writeContent(stage, audience);
    await versionPublishedAssets(stage);
    if (audience !== 'internal' && (await checkPagesAssets(stage)) + 1 > 20000) {
      throw new Error('超过 Cloudflare Pages 免费方案的 20,000 个文件上限');
    }
    for (const path of siteFiles.filter(file => file.endsWith('.html'))) await verifyHtml(stage, path.slice('playbook/'.length));
    await writeFile(join(stage, marker), audience + '\n');
    await chmod(stage, 0o755);
    if (existing) await rename(target, previous);
    try {
      await rename(stage, target);
    } catch (error) {
      if (existing) {
        needsRecovery = true;
        await rename(previous, target);
        needsRecovery = false;
      }
      throw error;
    }
    console.log('构建完成：' + target);
  } finally {
    if (!needsRecovery) await rm(lock, { recursive: true, force: true });
  }
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--help') {
  console.log(usage);
} else if (!args.length ||
  (args.length === 2 && args[0] === '--audience' && ['public', 'internal'].includes(args[1])) ||
  (args.length === 2 && args[0] === '--target' && args[1] === 'pages')) {
  await build(args[1] || 'public').catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
} else {
  console.error(usage);
  process.exitCode = 1;
}
