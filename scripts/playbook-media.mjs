import { execFile } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtemp, mkdir, readFile, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual, promisify } from 'node:util';
import { assetsFor, checkPublicImport, isArchiveMedia, loadPagesContent, loadPublicContent, modules, root } from './content-model.mjs';

const exec = promisify(execFile);
const indexPath = join(root, 'playbook/media-manifest.json');
const logicalPathPattern = /^assets\/(?:ui|motion|charts|cases)\/(?:[\w-]+\/)*[\w-]+\.[a-zA-Z0-9]+$/;
const mimeTypes = { '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.webp':'image/webp',
  '.gif':'image/gif', '.avif':'image/avif', '.mp4':'video/mp4', '.webm':'video/webm' };
export const mediaCacheControl = 'public, max-age=31536000, immutable';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const objectKey = (path, hash) => 'playbook/v1/' + hash + '/' + path;

function mimeFor(path) {
  const type = mimeTypes[extname(path).toLowerCase()];
  if (!logicalPathPattern.test(path) || !type) throw new Error('公开媒体路径无效：' + path);
  return type;
}

export function publicMediaPaths(content) {
  const paths = new Set();
  for (const module of modules) {
    for (const item of content[module]) {
      if (module === 'cases' && item.visibility !== 'public') throw new Error('公开媒体清单不能包含私有案例');
      for (const path of assetsFor(module, item).filter(isArchiveMedia)) {
        mimeFor(path);
        if (!path.startsWith('assets/' + module + '/')) throw new Error('素材与所属模块不符：' + path);
        paths.add(path);
      }
    }
  }
  return [...paths].sort();
}

async function sourceBytes(path) {
  const absolute = join(root, 'playbook', path);
  if (await realpath(absolute) !== absolute) throw new Error('归档路径不能经过符号链接：' + path);
  return readFile(absolute);
}

// Input comes from loadPublicContent (including a validated pending edit).
export async function createMediaManifest(content) {
  const files = {};
  for (const path of publicMediaPaths(content)) {
    const buffer = await sourceBytes(path);
    const sha256 = digest(buffer);
    files[path] = { key:objectKey(path, sha256), sha256, bytes:buffer.length, mime:mimeFor(path) };
  }
  return { version:1, files };
}

function validateManifest(manifest) {
  if (!manifest || manifest.version !== 1 || Object.keys(manifest).sort().join() !== 'files,version' ||
      !manifest.files || typeof manifest.files !== 'object' || Array.isArray(manifest.files)) {
    throw new Error('媒体清单格式无效');
  }
  for (const [path, entry] of Object.entries(manifest.files)) {
    const mime = mimeFor(path);
    if (!entry || Object.keys(entry).sort().join() !== 'bytes,key,mime,sha256' ||
        typeof entry.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(entry.sha256) ||
        !Number.isSafeInteger(entry.bytes) || entry.bytes <= 0 || entry.mime !== mime ||
        entry.key !== objectKey(path, entry.sha256)) throw new Error('媒体清单条目无效：' + path);
  }
  return manifest;
}

export function assertMediaCoverage(manifest, content) {
  if (!isDeepStrictEqual(Object.keys(manifest.files).sort(), publicMediaPaths(content))) {
    throw new Error('媒体清单必须与公开资料引用的媒体完全一致，请重新生成');
  }
}

export async function readMediaManifest() {
  return validateManifest(JSON.parse(await readFile(indexPath, 'utf8')));
}

export async function writeMediaManifest(manifest) {
  const temp = indexPath + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temp, JSON.stringify(validateManifest(manifest), null, 2) + '\n', { flag:'wx' });
    await rename(temp, indexPath);
  } finally { await rm(temp, { force:true }); }
}

export function publicMediaUrl(baseUrl, manifest, logicalPath) {
  let base;
  try { base = new URL(baseUrl); } catch { throw new Error('请设置 PLAYBOOK_MEDIA_BASE_URL 为公开 R2 HTTPS 域名'); }
  if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash ||
      base.pathname !== '/' || /(?:^|\.)(?:r2\.cloudflarestorage\.com|build\.patsnap\.info)$/i.test(base.hostname)) {
    throw new Error('媒体域名须为公开 HTTPS 根地址，不能使用 S3 API 端点');
  }
  if (!Object.hasOwn(manifest.files, logicalPath)) throw new Error('媒体清单缺少 ' + logicalPath);
  return new URL(manifest.files[logicalPath].key, base).href;
}

function checkBytes(bytes, entry) {
  if (bytes.length !== entry.bytes || digest(bytes) !== entry.sha256) throw new Error('媒体字节与已归档版本不符：' + entry.key);
}

export async function verifyPublishedMedia(manifest, baseUrl, request = fetch) {
  for (const [path, entry] of Object.entries(manifest.files)) {
    const url = publicMediaUrl(baseUrl, manifest, path);
    const res = await request(url, { redirect:'error', signal:AbortSignal.timeout(45000) });
    if (res.status !== 200) throw new Error(path + '：公开源返回 HTTP ' + res.status);
    const mime = res.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    const cache = (res.headers.get('cache-control') || '').toLowerCase().split(',').map(s => s.trim());
    if (mime !== entry.mime || !['public','immutable','max-age=31536000'].every(s => cache.includes(s)) ||
        cache.some(s => ['no-cache','no-store','private'].includes(s))) {
      throw new Error(path + '：公开源的 Content-Type 或 Cache-Control 不符');
    }
    const hash = createHash('sha256');
    let length = 0;
    for await (const chunk of res.body || []) {
      length += chunk.length;
      if (length > entry.bytes) throw new Error('公开媒体字节超出清单：' + path);
      hash.update(chunk);
    }
    if (length !== entry.bytes || hash.digest('hex') !== entry.sha256) throw new Error('公开媒体字节与清单不符：' + path);
  }
}

async function wrangler(args) {
  try {
    return await exec(process.env.PLAYBOOK_WRANGLER_BIN || 'wrangler', args);
  } catch (error) {
    if (process.env.PLAYBOOK_WRANGLER_BIN || error.code !== 'ENOENT') throw error;
    return exec('npx', ['--yes', 'wrangler@4.168.0', ...args]);
  }
}

const commandError = error => [error.message, error.stdout, error.stderr].join('\n');

async function putWrangler(bucket, entry, local, existing) {
  const target = bucket + '/' + entry.key;
  try {
    await wrangler(['r2','object','get',target,'--remote','--file',existing]);
  } catch (error) {
    if (!/The specified key does not exist|NoSuchKey/i.test(commandError(error))) throw error;
    await wrangler(['r2','object','put',target,'--remote','--file',local,
      '--content-type',entry.mime,'--cache-control',mediaCacheControl]);
    return 'uploaded';
  }
  checkBytes(await readFile(existing), entry);
  return 'unchanged';
}

async function putS3(bucket, entry, local, existing) {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!/^[a-f0-9]{32}$/i.test(account || '')) throw new Error('S3 模式需要 CLOUDFLARE_ACCOUNT_ID');
  const common = ['--region','auto','--endpoint-url','https://' + account + '.r2.cloudflarestorage.com','--no-cli-pager','s3api'];
  const target = ['--bucket',bucket,'--key',entry.key];
  try {
    await exec('aws', [...common,'put-object',...target,'--body',local,'--if-none-match','*',
      '--content-type',entry.mime,'--cache-control',mediaCacheControl]);
  } catch (error) {
    if (!/PreconditionFailed|ObjectLockedByBucketPolicy/.test(commandError(error))) throw error;
    await exec('aws', [...common,'get-object',...target,existing]);
    checkBytes(await readFile(existing), entry);
    return 'unchanged';
  }
  return 'uploaded';
}

async function upload(manifest, useS3) {
  const bucket = process.env.PLAYBOOK_R2_BUCKET;
  if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket || '')) throw new Error('请设置 PLAYBOOK_R2_BUCKET 为目标 R2 桶名');
  const current = await createMediaManifest(await loadPublicContent());
  if (!isDeepStrictEqual(manifest, current)) throw new Error('清单与本地原件不一致，请先运行 manifest 并检查变更');
  const temp = await mkdtemp(join(tmpdir(), 'playbook-r2-'));
  const local = join(temp,'source');
  const existing = join(temp,'existing');
  try {
    for (const [path, entry] of Object.entries(manifest.files)) {
      const buffer = await sourceBytes(path);
      checkBytes(buffer, entry);
      // Upload only these checked bytes, even if a curator replaces the original during a transfer.
      await checkPublicImport(path, buffer);
      await writeFile(local, buffer);
      const result = await (useS3 ? putS3 : putWrangler)(bucket, entry, local, existing);
      console.log(result + ' ' + path);
    }
  } finally { await rm(temp, { recursive:true, force:true }); }
}

const usage = `node scripts/playbook-media.mjs manifest
node scripts/playbook-media.mjs upload [--s3]   (PLAYBOOK_R2_BUCKET)
node scripts/playbook-media.mjs verify          (PLAYBOOK_MEDIA_BASE_URL)
upload defaults to Wrangler OAuth. --s3 uses AWS CLI v2, CLOUDFLARE_ACCOUNT_ID and standard AWS credentials.`;

async function main(args) {
  const [command, option] = args;
  if (!args.length || command === '--help') { console.log(usage); return; }
  if (!['manifest','upload','verify'].includes(command) || (args.length !== 1 &&
      !(command === 'upload' && args.length === 2 && option === '--s3'))) throw new Error(usage);
  if (command === 'manifest') {
    const lock = join(root, '.playbook-content-edit');
    await mkdir(lock);
    try {
      const manifest = await createMediaManifest(await loadPublicContent());
      await writeMediaManifest(manifest);
      console.log('公开媒体清单：' + Object.keys(manifest.files).length + ' 项');
    } finally { await rm(lock, { recursive:true, force:true }); }
    return;
  }
  const manifest = await readMediaManifest();
  if (command === 'upload') { await upload(manifest, option === '--s3'); return; }
  const base = process.env.PLAYBOOK_MEDIA_BASE_URL;
  const content = await loadPagesContent(path => publicMediaUrl(base, manifest, path));
  assertMediaCoverage(manifest, content);
  await verifyPublishedMedia(manifest, base);
  console.log('已验证公开响应、MIME、缓存和 SHA-256：' + Object.keys(manifest.files).length + ' 项');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.stderr || error.stdout || error.message);
    process.exitCode = 1;
  });
}
