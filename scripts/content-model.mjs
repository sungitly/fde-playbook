import { lstat, readFile, readdir, realpath, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
export const modules = ['frameworks', 'architecture', 'ui', 'motion', 'charts', 'cases', 'references', 'routes'];
const text = { type: 'string', minLength: 1 };
const url = { ...text, pattern: '^https://' };
const key = { ...text, pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$' };
const asset = { ...text, pattern: '^assets/(?:[a-zA-Z0-9_-]+/)+[a-zA-Z0-9_-]+\\.[a-zA-Z0-9]+$' };
const list = (items, minItems = 0) => ({ type: 'array', items, minItems });
const object = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required, additionalProperties: false });
const link = { type: 'array', prefixItems: [text, url], minItems: 2, maxItems: 2 };
const links = list(link);
const aliases = list(text);
const media = object({ type: {enum:['image','video','html']}, src:asset, poster:asset }, ['type','src']);
const license = object({name:text, file:asset});
const screen = object({src:asset, caption:text, source:url, capturedAt:{...text, pattern:'^[0-9]{4}-[0-9]{2}-[0-9]{2}$'}});
const source = object({label:text, url});
const choice = object({title:text, fit:text, why:text, work:text, links:list(link,1)});
const decision = {key, label:text, description:text, tradeoff:text, choices:list(choice,1)};

export const records = {
  frameworks: object({...decision, icon:{enum:['frameworks','ui','cases','route','charts','motion']}}),
  architecture: object(decision),
  ui: object({key, name:text, author:text, image:asset, note:text, url, license}, ['key','name','author','image','note','url']),
  motion: object({key, name:text, note:text, aliases, url, sourceLabel:text, preview:media, credit:text, license}, ['key','name','note','aliases','url','sourceLabel','preview','credit']),
  charts: object({key, name:text, layer:{enum:['macro','relation','deep']}, group:key, goal:text, fit:text, data:text, aliases, source, codeUrl:url,
    cover:asset, figures:list(object({src:asset,caption:text,url}),1),
    preview:{oneOf:[object({type:{enum:['gallery']}}),object({type:{enum:['plate']},id:key}),object({type:{enum:['renderer']},id:{enum:['edge-bundle','zoom-sunburst','sankey','upset','cohort','bump','ridgeline','survey-balance','linked-timeline','before-after-movement']}}),media]},
    catalogId:{type:'integer',minimum:0}}, ['key','name','group','goal','fit','data','aliases','source','preview']),
  references: object({key,name:text,url,note:text,tags:list(text,1),example:source,chart:key}, ['key','name','url','note','tags']),
  cases: object({key,name:text,visibility:{enum:['public','private']},type:text,note:text,takeaway:text,url,linkLabel:text,
    aliases,links,screenshots:list(screen),license}, ['key','name','visibility','note','takeaway','url','linkLabel','screenshots'])
};

export function schemaFor(module) {
  if (!modules.includes(module)) throw new Error('未知模块 ' + module);
  const schema = module === 'routes' ? {type:'array',maxItems:0} : list(records[module]);
  return { $schema:'https://json-schema.org/draft/2020-12/schema', ...schema };
}

// The JSON Schema returned by the CLI and the build share these constraints.
function validate(schema, value, path) {
  const fail = message => { throw new Error(path + ' · ' + message); };
  if (schema.oneOf) {
    for (const option of schema.oneOf) {
      try { validate(option, value, path); return; } catch {}
    }
    fail('预览类型或字段无效');
  }
  if (schema.enum && !schema.enum.includes(value)) fail('允许值 ' + schema.enum.join(', '));
  if (schema.type === 'string') {
    if (typeof value !== 'string' || !value.trim()) fail('需要非空文本');
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) fail('格式无效');
    if (schema === url) {
      const address = new URL(value);
      if (address.protocol !== 'https:' || address.username || address.password) fail('需要 HTTPS 来源链接');
    }
  }
  if (schema.type === 'integer' && (!Number.isInteger(value) || value < schema.minimum)) fail('需要非负整数');
  if (schema.type === 'array') {
    if (!Array.isArray(value) || value.length < (schema.minItems || 0) || value.length > (schema.maxItems ?? Infinity)) fail('条目数无效');
    value.forEach((item, i) => validate(schema.prefixItems?.[i] || schema.items, item, path + '[' + i + ']'));
  }
  if (schema.type === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail('需要对象');
    for (const field of schema.required) if (!Object.hasOwn(value, field)) fail('缺少 ' + field);
    for (const [field, item] of Object.entries(value)) {
      if (!Object.hasOwn(schema.properties, field)) fail('未知字段 ' + field);
      validate(schema.properties[field], item, path + '.' + field);
    }
  }
}

export function collectionPath(module, audience) {
  if (!modules.includes(module)) throw new Error('未知模块 ' + module);
  if (audience === 'private' && module === 'cases') return join(root, 'private-content/cases.json');
  if (audience !== 'public') throw new Error('Private 数据目录只接收项目案例');
  return join(root, 'playbook/content', module + '.json');
}

export async function loadRows(module, audience = 'public') {
  return JSON.parse(await readFile(collectionPath(module, audience), 'utf8'));
}

function assetFields(module, row) {
  const fields = [];
  if (module === 'cases') {
    for (const shot of row.screenshots) fields.push([shot, 'src']);
  } else if (module === 'ui') {
    fields.push([row, 'image']);
  } else if (row.preview) {
    if (row.preview.src) fields.push([row.preview, 'src']);
    if (row.preview.poster) fields.push([row.preview, 'poster']);
  }
  if (module === 'charts' && row.cover) fields.push([row, 'cover']);
  if (module === 'charts') for (const figure of row.figures || []) fields.push([figure, 'src']);
  if (row.license?.file) fields.push([row.license, 'file']);
  return fields;
}

export function assetsFor(module, row) {
  return assetFields(module, row).map(([owner, field]) => owner[field]);
}

export function assetSource(name, audience) {
  return audience === 'private'
    ? join(root, 'private-content/images', name.slice('assets/private-cases/'.length))
    : join(root, 'playbook', name);
}

const mediaExtensions = { image: /\.(png|jpe?g|webp|gif|avif)$/i, video: /\.(webm|mp4)$/i, html: /\.html$/i };

export function isArchiveMedia(path) {
  return mediaExtensions.image.test(path) || mediaExtensions.video.test(path);
}

// Check the declared container, without depending on a graphics or video decoder.
function hasMediaSignature(file, bytes) {
  const extension = extname(file).toLowerCase();
  const tag = (offset, length) => bytes.toString('latin1', offset, offset + length);
  switch (extension) {
    case '.png':
      return bytes.length > 32 && bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a','hex')) && tag(12, 4) === 'IHDR';
    case '.jpg':
    case '.jpeg':
      return bytes.length > 4 && tag(0, 3) === '\xff\xd8\xff' && bytes.lastIndexOf(Buffer.from([0xff, 0xd9])) > 2;
    case '.webp':
      return bytes.length > 20 && tag(0, 4) === 'RIFF' && tag(8, 4) === 'WEBP' && ['VP8 ', 'VP8L', 'VP8X'].includes(tag(12, 4))
        && bytes.readUInt32LE(4) + 8 <= bytes.length;
    case '.gif':
      return bytes.length > 13 && ['GIF87a', 'GIF89a'].includes(tag(0, 6));
    case '.avif':
    case '.mp4': {
      if (bytes.length < 16 || tag(4, 4) !== 'ftyp') return false;
      const end = bytes.readUInt32BE(0);
      if (end < 16 || end > bytes.length || end % 4 !== 0) return false;
      const brands = [tag(8, 4)];
      for (let offset = 16; offset < end; offset += 4) brands.push(tag(offset, 4));
      return extension === '.avif' ? brands.some(value => value === 'avif' || value === 'avis')
        : brands.some(value => /^(?:iso.|mp4.|M4V |avc1|dash|MSNV|3g[p2].)$/.test(value));
    }
    case '.webm':
      return bytes.length > 8 && bytes.readUInt32BE(0) === 0x1a45dfa3 && bytes.subarray(0, 4096).includes('webm');
    case '.html':
      return /<(?:!doctype\s+html|html|head|body|div|canvas|svg|script|style)\b/i.test(bytes.toString('utf8'));
    default:
      return true;
  }
}

const digest = data => createHash('sha256').update(data).digest('hex');
const reservedPrivateText = /\bbuild\.patsnap\.info\b|assets\/private-cases\/|private-content\//i;

function checkPublicText(content, label, boundary) {
  if (reservedPrivateText.test(content) || boundary?.markers.some(marker => content.includes(marker))) {
    throw new Error(label + ' · 公开资料引用了内网内容');
  }
}

function checkPublicBytes(name, bytes, boundary, isText) {
  if (boundary?.imageHashes.has(digest(bytes))) throw new Error(name + ' · 公开素材与私有截图内容相同');
  if (!bytes.length || !hasMediaSignature(name, bytes)) throw new Error(name + ' · 文件签名与媒体格式不符');
  if (isText) {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    if (text.includes('\0')) throw new Error(name + ' · 文本文件含有二进制内容');
    checkPublicText(text, name, boundary);
  }
}

export async function checkPublicImport(logicalPath, bytes) {
  if (typeof logicalPath !== 'string' || !new RegExp(asset.pattern).test(logicalPath) ||
      !/^assets\/(?:ui|charts|motion|cases)\//.test(logicalPath)) {
    throw new Error('公开素材路径无效');
  }
  const isText = /\.(?:html|txt|md)$/i.test(logicalPath);
  if (!isArchiveMedia(logicalPath) && !isText) throw new Error('不支持的归档素材格式');
  if (!(bytes instanceof Uint8Array)) throw new Error('需要素材文件字节');
  const boundary = await privateBoundary();
  checkPublicText(logicalPath, logicalPath, boundary);
  checkPublicBytes(logicalPath, Buffer.from(bytes), boundary, isText);
}

async function addUnregisteredImageHashes(directory, knownPaths, hashes) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await addUnregisteredImageHashes(path, knownPaths, hashes);
    } else if (entry.isFile() && !knownPaths.has(path)) {
      const bytes = await readFile(path);
      // Retain protection if an original was also renamed inside the private archive.
      if (mediaExtensions.image.test(path) || ['jpg', 'png', 'webp', 'gif', 'avif'].some(ext => hasMediaSignature('image.' + ext, bytes))) {
        hashes.add(digest(bytes));
      }
    }
  }
}

async function privateBoundary(proposed) {
  if (proposed === undefined) {
    try { await stat(join(root, 'private-content')); }
    catch (error) {
      if (error.code === 'ENOENT') return undefined;
      throw error;
    }
    proposed = await loadRows('cases', 'private');
  }
  const imageHashes = await checkRows('cases', proposed, 'private');
  const directory = join(root, 'private-content/images');
  let directoryInfo;
  try { directoryInfo = await lstat(directory); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (directoryInfo) {
    if (!directoryInfo.isDirectory() || await realpath(directory) !== directory) throw new Error('私有素材目录须为实际目录');
    const knownPaths = new Set(proposed.flatMap(item => item.screenshots.map(shot => assetSource(shot.src, 'private'))));
    await addUnregisteredImageHashes(directory, knownPaths, imageHashes);
  }
  return {
    keys: new Set(proposed.map(item => item.key)),
    markers: [...new Set(proposed.flatMap(item => [item.key, item.name, item.url]))],
    imageHashes
  };
}

export async function checkRows(module, rows, audience = 'public', boundary, resolveMedia) {
  validate(schemaFor(module), rows, module);
  const keys = new Set();
  const privateImages = new Set();
  for (const item of rows) {
    if (keys.has(item.key)) throw new Error('重复 key ' + module + '/' + item.key);
    keys.add(item.key);
    if (module === 'cases') {
      if (boundary?.keys.has(item.key)) throw new Error('Public 和 Private 案例 key 重复');
      if (item.visibility !== audience) throw new Error(item.key + ' · visibility 与数据目录不匹配');
      if (audience === 'public' && (item.screenshots.length < 5 || item.screenshots.length > 10)) throw new Error(item.key + ' · Public 案例需 5–10 张截图');
      if (new Set(item.screenshots.map(shot => shot.src)).size !== item.screenshots.length) throw new Error(item.key + ' · 截图文件重复');
      for (const shot of item.screenshots) {
        const date = new Date(shot.capturedAt);
        if (isNaN(date) || date.toISOString().slice(0,10) !== shot.capturedAt) throw new Error(item.key + ' · 截图日期无效');
        if (!mediaExtensions.image.test(shot.src)) throw new Error(item.key + ' · 截图格式无效');
      }
    }
    if (audience === 'public') checkPublicText(JSON.stringify(item), module + '/' + item.key, boundary);
    if (['plate','renderer'].includes(item.preview?.type) && item.preview.id !== item.key) throw new Error(item.key + ' · 本地交互图使用相同的 renderer ID 和 key');
    if (item.preview?.src && !mediaExtensions[item.preview.type].test(item.preview.src)) throw new Error(item.key + ' · 预览扩展名和类型不符');
    if (item.preview?.poster && !mediaExtensions.image.test(item.preview.poster)) throw new Error(item.key + ' · 海报格式无效');
    if (module === 'charts') {
      if (item.preview.type === 'gallery' && !item.figures?.length) throw new Error(item.key + ' · 缺少图表原图');
      if (item.figures?.some(figure => !mediaExtensions.image.test(figure.src))) throw new Error(item.key + ' · 原图格式无效');
    }
    if (module === 'ui' && !mediaExtensions.image.test(item.image)) throw new Error(item.key + ' · UI 预览格式无效');
    for (const name of assetsFor(module,item)) {
      const prefix = audience === 'private' ? 'assets/private-cases/' : 'assets/' + module + '/';
      if (!name.startsWith(prefix)) throw new Error(item.key + ' · 素材须存于 ' + prefix);
      if (resolveMedia && isArchiveMedia(name)) {
        resolveMedia(name);
        continue;
      }
      const path = assetSource(name, audience);
      if (await realpath(path) !== path || !(await stat(path)).isFile()) throw new Error('素材须为普通文件 ' + name);
      const bytes = await readFile(path);
      if (audience === 'public') {
        checkPublicBytes(name, bytes, boundary, name === item.license?.file || mediaExtensions.html.test(name));
      } else if (!hasMediaSignature(name, bytes)) {
        throw new Error(name + ' · 文件签名与媒体格式不符');
      }
      if (audience === 'private' && item.screenshots.some(shot => shot.src === name)) privateImages.add(digest(bytes));
    }
  }
  return privateImages;
}

async function collectPublicContent(replacements, boundary, resolveMedia) {
  const content = {};
  for (const module of modules) {
    const rows = replacements[module] ?? await loadRows(module);
    await checkRows(module, rows, 'public', boundary, resolveMedia);
    content[module] = rows;
  }
  return content;
}

export async function loadPublicContent(replacements = {}, proposedPrivateCases) {
  return collectPublicContent(replacements, await privateBoundary(proposedPrivateCases));
}

// The Pages checkout contains public metadata and source code. Media integrity was
// checked when the archive manifest was prepared in the local content workspace.
export async function loadPagesContent(resolveMedia) {
  return collectPublicContent({}, undefined, resolveMedia);
}

export function usePublishedMedia(content, resolveMedia) {
  const published = structuredClone(content);
  for (const [module, rows] of Object.entries(published)) {
    for (const row of rows) {
      for (const [owner, field] of assetFields(module, row)) {
        if (isArchiveMedia(owner[field])) owner[field] = resolveMedia(owner[field]);
      }
    }
  }
  return published;
}

export const contentScript = content => '// Generated from playbook/content/*.json\nconst playbookContent = ' + JSON.stringify(content,null,2) + ';\n';
