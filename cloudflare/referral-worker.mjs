import {platforms} from '../referrals/platforms.js';
const origin='https://akash12740.github.io';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store'}});
export async function referralFetch(request,env){
 const path=new URL(request.url).pathname;
 if(request.method==='GET'&&path==='/referrals/platforms')return json(platforms.filter(p=>p.visible));
 if(request.method==='GET'&&path==='/referrals/stats'){
  const rows=await env.DB.prepare('SELECT slug,SUM(clicks) AS clicks FROM referral_clicks GROUP BY slug').all();
  const checks=await env.DB.prepare('SELECT slug,checked_at,status FROM referral_checks').all();
  return json({clicks:rows.results,checks:checks.results});
 }
 if(request.method==='GET'&&path.startsWith('/referrals/go/')){
  const slug=path.slice('/referrals/go/'.length),p=platforms.find(x=>x.slug===slug&&x.visible);
  if(!p)return json({error:'Unknown platform'},404);
  try{await env.DB.prepare('INSERT INTO referral_clicks(day,slug,clicks) VALUES(date(\'now\'),?,1) ON CONFLICT(day,slug) DO UPDATE SET clicks=clicks+1').bind(slug).run();}catch{}
  return Response.redirect(p.url,302);
 }
 return json({error:'Not found'},404);
}
export async function referralScheduled(env){
 for(const p of platforms.filter(x=>x.visible)){
  let status='unreachable';
  try{const r=await fetch(p.url,{method:'HEAD',redirect:'follow',signal:AbortSignal.timeout(12000)});status=r.ok?'reachable':('http '+r.status);}catch{}
  await env.DB.prepare('INSERT INTO referral_checks(slug,checked_at,status) VALUES(?,?,?) ON CONFLICT(slug) DO UPDATE SET checked_at=excluded.checked_at,status=excluded.status').bind(p.slug,new Date().toISOString(),status).run();
 }
}
