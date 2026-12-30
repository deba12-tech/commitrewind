import { mkdir, writeFile, cp } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import worker from '../worker/index.js';

const root = resolve('dist/vercel');
const base = 'https://commitrewind.local';
const html = await worker.fetch(new Request(base + '/'));
if (!html.ok) throw new Error('Failed to render landing page');
const page = await html.text();
const assetPaths = [...page.matchAll(/(?:href|src)="(\/assets\/[a-z]+-[a-f0-9]{12}\.(?:css|js))"/g)].map(m => m[1]);
if (new Set(assetPaths).size !== 2) throw new Error('Expected fingerprinted JavaScript and CSS');
await mkdir(root,{recursive:true});
await writeFile(resolve(root,'index.html'),page);
for (const path of [...new Set(assetPaths),'/favicon.svg']) {
  const response = await worker.fetch(new Request(base + path));
  if (!response.ok) throw new Error('Missing asset: '+path);
  const dest = resolve(root,path.slice(1));
  await mkdir(dirname(dest),{recursive:true});
  await writeFile(dest,Buffer.from(await response.arrayBuffer()));
}
await cp('static',root,{recursive:true});
console.log('Vercel static output ready: HTML, CSS, JS, favicon, sitemap, robots and social image');
