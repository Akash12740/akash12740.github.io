import { referralFetch, referralScheduled } from './referral-worker.mjs';
// Public job-feed worker. Never stores personal data or sends applications.
export function normalize(rows) {
  if (!Array.isArray(rows)) throw Error('Invalid feed');
  const seen=new Set(), jobs=[];
  for (const r of rows) {
    if (!r || !r.id || !r.position || !r.url) continue;
    let u; try { u=new URL(r.url); } catch { continue; }
    if (u.protocol!=='https:' || seen.has(u.href)) continue;
    seen.add(u.href);
    jobs.push({id:String(r.id),title:String(r.position).trim().slice(0,250),company:String(r.company||'').trim().slice(0,200),url:u.href,description:String(r.description||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,5000),type:/intern/i.test(r.position)?'Internship':'Job',source:'Remote OK',date:String(r.date||''),tags:Array.isArray(r.tags)?r.tags.map(String).slice(0,30):[]});
    if(jobs.length===500) break;
  }
  return jobs;
}
export async function refresh(env) {
  const response=await fetch('https://remoteok.com/api',{headers:{'User-Agent':'AkashCareerFeed/1.0 (public job feed reader)'}});
  if(!response.ok) throw Error('Feed HTTP '+response.status);
  const jobs=normalize(await response.json());
  if(!jobs.length) throw Error('Empty feed; previous snapshot retained');
  const snapshot={source:'https://remoteok.com/',updated:new Date().toISOString(),jobs};
  await env.DB.prepare('INSERT INTO public_feed (id, snapshot) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET snapshot=excluded.snapshot').bind(JSON.stringify(snapshot)).run();
  return jobs.length;
}
export default {
  async scheduled(event,env,ctx) { ctx.waitUntil(Promise.allSettled([refresh(env),referralScheduled(env)])); },
  async fetch(request,env) {
    const path=new URL(request.url).pathname;
    if(path.startsWith('/referrals/')) return referralFetch(request,env);
    if(request.method!=='GET') return new Response('Method not allowed',{status:405});
    if(path==='/health') return Response.json({service:'akash-career-feed',status:'running'});
    if(path!=='/feed') return new Response('Not found',{status:404});
    const row=await env.DB.prepare('SELECT snapshot FROM public_feed WHERE id=1').first();
    if(!row) return Response.json({error:'Feed not initialized'}, {status:503});
    return new Response(row.snapshot,{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age=300','Access-Control-Allow-Origin':'https://akash12740.github.io'}});
  }
};
