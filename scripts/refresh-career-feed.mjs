import {writeFile, mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export function normalize(rows) {
  if (!Array.isArray(rows)) throw Error('Invalid feed');
  const seen=new Set(), out=[];
  for (const r of rows) {
    if (!r || !r.id || !r.position || !r.url) continue;
    let u; try {u=new URL(r.url)} catch {continue}
    if (u.protocol!=='https:' || seen.has(u.href)) continue;
    seen.add(u.href);
    out.push({id:String(r.id),title:String(r.position).trim().slice(0,250),company:String(r.company||'').trim().slice(0,200),url:u.href,description:String(r.description||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,5000),type:/intern/i.test(r.position)?'Internship':'Job',source:'Remote OK',date:String(r.date||''),tags:Array.isArray(r.tags)?r.tags.map(String).slice(0,30):[]});
  }
  return out.slice(0,500);
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const response=await fetch('https://remoteok.com/api',{headers:{'User-Agent':'AkashCareerFeed/1.0 (public job feed reader)'}});
  if(!response.ok)throw Error('Feed HTTP '+response.status);
  const jobs=normalize(await response.json());
  if(!jobs.length)throw Error('Empty feed; keeping previous snapshot');
  await mkdir('assets/data',{recursive:true});
  await writeFile('assets/data/career-feed.json',JSON.stringify({source:'https://remoteok.com/',updated:new Date().toISOString(),jobs},null,2)+'\n');
  console.log('Saved '+jobs.length+' public jobs');
}
