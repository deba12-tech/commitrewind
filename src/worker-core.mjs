/** CommitRewind: one explicitly requested public profile calendar per recap. */
const GITHUB = 'https://github.com';
const API = 'https://api.github.com';
const UA = 'CommitRewind/1.0 (annual public contribution recap)';
const MAX_YEAR = () => new Date().getUTCFullYear();
const MIN_YEAR = 2008;
const VALID_USER = /^(?=.{1,39}$)[A-Za-z\d]+(?:-[A-Za-z\d]+)*$/;
const DAY = 86400000;
const safeNum = (n) => Number.isSafeInteger(n) && n >= 0 ? n : null;
function iso(date){return date.toISOString().slice(0,10)}
export function daysForYear(year, now = new Date()) {
  const start = Date.UTC(year,0,1), end = Math.min(Date.UTC(year,11,31), Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));
  const out=[]; for(let t=start;t<=end;t+=DAY)out.push(iso(new Date(t)));return out;
}
function attributes(tag){let out={};for(let m of tag.matchAll(/([a-zA-Z0-9:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))out[m[1]]=m[2]??m[3];return out}
const strip = (v='') => v.replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/\s+/g,' ').trim();
function countFromText(raw){
 const t=strip(raw); if(/^no contributions?\b/i.test(t))return 0;
 const m=t.match(/^(\d[\d,]*)\s+contributions?\b/i);if(!m)return null;
 return safeNum(Number(m[1].replace(/,/g,'')));
}
export function parseCalendar(html,year,now=new Date()){
  if(typeof html!=='string'||html.length>2500000)throw new Error('GitHub calendar format was unavailable.');
  const tip=new Map();
  for(const m of html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/gi)){
    const a=attributes(m[1]),n=countFromText(m[2]); if(a.for&&n!==null)tip.set(a.for,n);
  }
  const data=new Map();
  for(const m of html.matchAll(/<(?:td|rect)\b[^>]*\bdata-date\s*=\s*["'][^"']+["'][^>]*>/gi)){
    const a=attributes(m[0]); if(!/^\d{4}-\d{2}-\d{2}$/.test(a['data-date']||''))continue;
    if(!a['data-date'].startsWith(String(year)+'-'))continue;
    let n=tip.get(a.id);
    if(n===undefined&&/^\d+$/.test(a['data-count']||''))n=safeNum(Number(a['data-count']));
    if(n===undefined||n===null)n=countFromText(a['aria-label']||'');
    if(n!==null&&n!==undefined){if(data.has(a['data-date'])&&data.get(a['data-date'])!==n)throw new Error('Conflicting calendar figures.'); data.set(a['data-date'],n)}
  }
  const expected=daysForYear(year,now);
  if(!expected.length||expected.some(d=>!data.has(d)))throw new Error('GitHub did not return a complete visible calendar for this year.');
  const days=expected.map(date=>({date,count:data.get(date)}));
  const total=days.reduce((s,d)=>s+d.count,0);
  const heading=html.match(/<h2\b[^>]*id=["']js-contribution-activity-description["'][^>]*>([\s\S]*?)<\/h2>/i);
  if(heading){
    const label=strip(heading[1]),m=label.match(/^(\d[\d,]*)\s+contributions?\s+in\s+(\d{4})/i);
    if(m&&Number(m[2])===year&&Number(m[1].replace(/,/g,''))!==total)throw new Error('GitHub calendar total did not match the daily counts.');
  }
  return {days,total,through:expected.at(-1),visibleTitle:heading?strip(heading[1]):null};
}
export function metrics(days){
  const months=Array(12).fill(0),weekdays=Array(7).fill(0);
  let total=0,active=0,run=0,longest=0,peak=null,first=null,last=null;
  for(const d of days){const count=d.count,dt=new Date(d.date+'T00:00:00Z');total+=count;months[dt.getUTCMonth()]+=count;weekdays[dt.getUTCDay()]+=count;
    if(count){active++;run++;longest=Math.max(longest,run);if(!first)first=d.date;last=d.date;if(!peak||count>peak.count)peak={date:d.date,count}}else run=0;
  }
  return {total,active,longest,peak,first,last,months,weekdays,dayCount:days.length,busiestMonth:total?months.indexOf(Math.max(...months)):null,busiestWeekday:total?weekdays.indexOf(Math.max(...weekdays)):null};
}
async function call(url, accept, timeout=9500){
  const abort=new AbortController(), timer=setTimeout(()=>abort.abort(),timeout);
  try{
    const res=await fetch(url,{headers:{'User-Agent':UA,Accept:accept,'X-GitHub-Api-Version':'2022-11-28'},redirect:'error',signal:abort.signal});
    if(res.status===429||res.status===403){return {kind:'limit',status:res.status}}
    if(!res.ok)return {kind:'error',status:res.status};
    if(accept==='text/html'){const b=await res.text();if(b.length>2500000)return{kind:'error',status:502};return {kind:'ok',value:b}}
    return {kind:'ok',value:await res.json()};
  }catch{return {kind:'error',status:502}}finally{clearTimeout(timer)}
}
const apiCall=url=>call(url,'application/vnd.github+json');
const searchUrl=(path,q,extra='')=>API+'/search/'+path+'?q='+encodeURIComponent(q)+extra;
const publicRepo=(r,user)=>{
 const fname=typeof r.full_name==='string'?r.full_name:'';
 if(!fname.toLowerCase().startsWith(user.toLowerCase()+'/')||!/^[-A-Za-z0-9_.]+\/[-A-Za-z0-9_.]+$/.test(fname))return null;
 return {name:String(r.name).slice(0,100),url:GITHUB+'/'+fname,language:typeof r.language==='string'?r.language.slice(0,40):null,stars:safeNum(r.stargazers_count),fork:Boolean(r.fork),created:typeof r.created_at==='string'?r.created_at.slice(0,10):null};
};
export async function fetchRecap(user, year, now=new Date()){
 const start=year+'-01-01',through=daysForYear(year,now).at(-1);
 const calurl=GITHUB+'/users/'+encodeURIComponent(user)+'/contributions?from='+start+'&to='+year+'-12-31';
 const calendar=await call(calurl,'text/html');
 if(calendar.kind!=='ok'){
   if(calendar.kind==='limit')throw Object.assign(new Error('GitHub temporarily limits requests. Try again later.'),{status:429});
   throw Object.assign(new Error(calendar.status===404?'This profile or year was not found. Check the username and year.':'GitHub could not provide a visible contribution calendar. Try again later or check that the profile is public.'),{status:calendar.status===404?404:502});
 }
 let parsed;try{parsed=parseCalendar(calendar.value,year,now)}catch(e){throw Object.assign(new Error(e.message+' Check that the profile is public and try again later.'),{status:422})}
 const summary=metrics(parsed.days);
 const range=start+'..'+through;let repos=null,prs=null,issues=null;const unavailable=[];
 const repoRes=await apiCall(searchUrl('repositories','user:'+user+' created:'+range,'&per_page=100&sort=stars&order=desc'));
 if(repoRes.kind==='ok'&&repoRes.value?.incomplete_results===false&&safeNum(repoRes.value.total_count)!==null&&Array.isArray(repoRes.value.items)){
    const items=repoRes.value.items.map(r=>publicRepo(r,user)).filter(Boolean);
    const langs={};for(const r of items){if(r.language&&!r.fork)langs[r.language]=(langs[r.language]||0)+1}
    repos={total:repoRes.value.total_count,returned:items.length,complete:repoRes.value.total_count===items.length,items:items.slice(0,3),languages:Object.entries(langs).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,4),languageRepoCount:items.filter(r=>r.language&&!r.fork).length};
 }else unavailable.push('public repositories');
 if(repoRes.kind!=='limit'){
   const pr=await apiCall(searchUrl('issues','author:'+user+' is:pr created:'+range,'&per_page=1'));
   if(pr.kind==='ok'&&pr.value?.incomplete_results===false)prs=safeNum(pr.value.total_count);
   if(prs===null)unavailable.push('pull requests');
   if(pr.kind!=='limit'){
     const ir=await apiCall(searchUrl('issues','author:'+user+' is:issue created:'+range,'&per_page=1'));
     if(ir.kind==='ok'&&ir.value?.incomplete_results===false)issues=safeNum(ir.value.total_count);
   }
   if(issues===null)unavailable.push('issues');
 }else unavailable.push('pull requests','issues');
 return {user,year,through:parsed.through,days:parsed.days,summary,repos,prs,issues,unavailable,source:GITHUB+'/'+user+'?tab=overview&from='+start+'&to='+through,generatedAt:new Date().toISOString(),scope:'Publicly visible GitHub contribution count; public repository and issue search results.'};
}
const HEADERS={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Strict-Transport-Security':'max-age=31536000','Content-Security-Policy':"default-src 'self';script-src 'self';style-src 'self' 'unsafe-inline';img-src 'self' data: blob: https://avatars.githubusercontent.com;connect-src 'self';object-src 'none';base-uri 'none';form-action 'self';frame-ancestors 'none'"};
function response(body,status=200,contentType='application/json; charset=utf-8',extra={}){
return new Response(body,{status,headers:{...HEADERS,'Content-Type':contentType,...extra}})}
const json=(obj,status=200,extra={})=>response(JSON.stringify(obj),status,'application/json; charset=utf-8',extra);
const FAVICON='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" fill="#25243a" stroke="#e9f574" stroke-width="4"/><path fill="#d9fa67" d="M14 22h28v-8l13 14-13 14v-8H22v14H12V29z"/></svg>';
export default {async fetch(request,env,ctx){
 const u=new URL(request.url);
 if(request.method!=='GET'&&request.method!=='HEAD')return json({error:'Method not allowed.'},405,{Allow:'GET, HEAD'});
 if(u.pathname==='/')return response(PAGE,200,'text/html; charset=utf-8',{'Cache-Control':'no-store'});
 if(u.pathname===STYLE_PATH||u.pathname==='/style.css')return response(STYLE,200,'text/css; charset=utf-8',{'Cache-Control':u.pathname===STYLE_PATH?'public, max-age=31536000, immutable':'no-store'});
 if(u.pathname===CLIENT_PATH||u.pathname==='/app.js')return response(CLIENT,200,'application/javascript; charset=utf-8',{'Cache-Control':u.pathname===CLIENT_PATH?'public, max-age=31536000, immutable':'no-store'});
 if(u.pathname==='/favicon.svg')return response(FAVICON,200,'image/svg+xml',{'Cache-Control':'public, max-age=3600'});
 if(u.pathname!=='/api/recap')return json({error:'Page not found.'},404);
 if(request.method!=='GET')return json({error:'Method not allowed.'},405);
 const user=(u.searchParams.get('user')||'').trim(), year=Number(u.searchParams.get('year')||MAX_YEAR());
 if(!VALID_USER.test(user)||!Number.isInteger(year)||year<MIN_YEAR||year>MAX_YEAR())return json({error:'Enter a valid public GitHub username and year.'},400);
 const clean=new URL(u.origin+'/api/recap'); clean.searchParams.set('user',user.toLowerCase()); clean.searchParams.set('year',String(year));
 const cacheKey=new Request(clean.href,{method:'GET'});
 let cache;try{cache=caches.default;const hit=await cache.match(cacheKey);if(hit)return hit}catch{}
 try{
   const recap=await fetchRecap(user,year);
   const out=json(recap,200,{'Cache-Control':'public, max-age=180, s-maxage=600'});
   if(cache&&ctx?.waitUntil)ctx.waitUntil(cache.put(cacheKey,out.clone()).catch(()=>{}));
   return out;
 }catch(e){return json({error:e?.message||'GitHub data is not available right now. Please try again.'},e?.status||502,{'Cache-Control':'no-store'})}
}};
