import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import handler from '../api/recap.js';
import config from '../vercel.json' with { type: 'json' };
import { daysForYear } from '../worker/index.js';

const page = await readFile('dist/vercel/index.html','utf8');
assert.match(page,/LOAD MY REWIND/);
assert.match(page,/rel="canonical" href="https:\/\/commitrewind-ten\.vercel\.app\//);
assert.match(page,/name="google-site-verification" content="[A-Za-z0-9_-]+"/);
assert.match(page,/name="cr-analytics-id" content="G-[A-Z0-9]+"/);
assert.match(await readFile('dist/vercel/robots.txt','utf8'),/Sitemap: https:\/\/commitrewind-ten\.vercel\.app\/sitemap\.xml/);
assert.match(await readFile('dist/vercel/sitemap.xml','utf8'),/<loc>https:\/\/commitrewind-ten\.vercel\.app\/<\/loc>/);
assert.ok((await readFile('dist/vercel/social-preview.jpg')).length>1000);
const refs = [...page.matchAll(/(?:href|src)="(\/assets\/[a-z]+-[a-f0-9]{12}\.(?:css|js))"/g)].map(m => m[1]);
assert.equal(new Set(refs).size,2);
for (const path of refs) assert.ok((await readFile('dist/vercel'+path)).length > 100);
assert.match(await readFile('dist/vercel/favicon.svg','utf8'),/<svg/);
assert.equal(config.outputDirectory,'dist/vercel');
assert.equal(config.framework,null);
const invalid=await handler.fetch(new Request('https://commitrewind.local/api/recap?user=bad!input&year=2025'));
assert.equal(invalid.status,400);
assert.equal(invalid.headers.get('X-Content-Type-Options'),'nosniff');
const unsupported=await handler.fetch(new Request('https://commitrewind.local/api/recap',{method:'POST'}));
assert.equal(unsupported.status,405);
// Use deterministic mock upstream responses to test the Vercel function end-to-end
// without requesting or substituting any user's real GitHub data.
const realFetch=globalThis.fetch;
const year=2024;
const days=daysForYear(year,new Date());
const calendar=days.map((date,i)=>'<td data-date="'+date+'" data-count="'+(i<3?2:0)+'"></td>').join('');
try {
  globalThis.fetch=async (url)=>{
    const u=new URL(url);
    if(u.hostname==='github.com')return new Response(calendar);
    if(u.hostname==='api.github.com')return Response.json({total_count:0,incomplete_results:false,items:[]});
    throw new Error('Unexpected test endpoint');
  };
  const good=await handler.fetch(new Request('https://commitrewind.local/api/recap?user=fixture&year='+year));
  assert.equal(good.status,200);
  const d=await good.json();
  assert.equal(d.summary.total,6);
  assert.equal(d.summary.active,3);
  assert.equal(d.summary.longest,3);
  assert.equal(d.days.length,366);
  assert.equal(d.repos.total,0);
  assert.equal(d.prs,0);
} finally {globalThis.fetch=realFetch;}
console.log('Vercel build and API adapter passed asset, validation, header and mocked upstream checks.');
