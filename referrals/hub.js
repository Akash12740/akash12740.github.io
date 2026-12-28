import {logActivity, mountActivityLog} from './activity-log.js';
import {platforms} from './platforms.js';
const worker='https://akash12740-github-io.aksainibits.workers.dev';
let online=false, trackedSlugs=new Set(), stats={clicks:[],checks:[]};
const $=id=>document.getElementById(id), key='akash-referral-draft-v1';
let data=structuredClone(platforms), editing=null, localChanges=false;
try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved)){data=saved;localChanges=true;}}catch{}
const validUrl=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
function save(){logActivity('Registry saved');localChanges=true;try{localStorage.setItem(key,JSON.stringify(data));$('notice').textContent='Saved in this browser only.';}catch{$('notice').textContent='Browser storage unavailable; export to retain changes.';}}
function logo(p){
 const wrap=el('span',undefined,'platform-logo');
 const fallback=el('span',p.name.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase(),'logo-fallback');
 fallback.setAttribute('aria-hidden','true');wrap.append(fallback);
 try{const domain=new URL(p.url).hostname.replace(/^(www|app|work|refer|t|t\d+)\./,'');
 const img=el('img');img.alt='';img.width=40;img.height=40;img.loading='lazy';img.referrerPolicy='no-referrer';
 img.onload=()=>{fallback.hidden=true;};img.onerror=()=>{img.remove();fallback.hidden=false;};
 img.src='https://www.google.com/s2/favicons?sz=64&domain='+encodeURIComponent(domain);wrap.append(img);
 }catch{}return wrap;
}
function render(){const q=$('search').value.toLowerCase(),cat=$('category').value;const rows=data.filter(p=>p.visible&&validUrl(p.url)&&[p.name,p.description,...p.tags].join(' ').toLowerCase().includes(q)&&(!cat||p.tags.includes(cat))).sort((a,b)=>Number(b.featured)-Number(a.featured));$('cards').replaceChildren();$('count').textContent=rows.length+' platform(s)';for(const p of rows){const card=el('article',undefined,'card');const heading=el('div',undefined,'platform-heading');heading.append(logo(p),el('h2',p.name));card.append(heading,el('p',p.description));for(const t of p.tags)card.append(el('span',t,'tag'));const check=stats.checks.find(x=>x.slug===p.slug);card.append(el('p','Eligibility and referral terms unverified.'));if(check)card.append(el('small','Link check: '+check.status+' · '+check.checked_at));const actions=el('div',undefined,'actions'),a=el('a','Apply via referral ↗','primary');a.href=online&&!localChanges&&trackedSlugs.has(p.slug)?worker+'/referrals/go/'+encodeURIComponent(p.slug):p.url;a.target='_blank';a.rel='noopener noreferrer sponsored';const copy=el('button','Copy link');copy.onclick=async()=>{try{await navigator.clipboard.writeText(p.url);copy.textContent='Copied';}catch{copy.textContent='Copy unavailable';}};actions.append(a,copy);card.append(actions);$('cards').append(card);}}
function categories(){const old=$('category').value;$('category').replaceChildren(new Option('All categories',''));for(const t of [...new Set(data.flatMap(p=>p.tags))].sort())$('category').add(new Option(t,t));$('category').value=old;}
function reset(){editing=null;$('edit').reset();}
function manage(){const list=$('manage-list');list.replaceChildren();data.forEach((p,i)=>{const row=el('div',p.name+' · '+(p.visible?'Visible':'Hidden')+' '),b=el('button','Edit');b.onclick=()=>{editing=i;$('name').value=p.name;$('url').value=p.url;$('description').value=p.description;$('tags').value=p.tags.join(', ');$('visible').checked=p.visible;$('featured').checked=p.featured;};row.append(b);list.append(row);});}
$('search').oninput=render;$('category').onchange=render;
$('manage-link').onclick=()=>{$('manage').hidden=false;manage();};
if(location.hash==='#manage'){$('manage').hidden=false;manage();}
$('edit').onsubmit=e=>{e.preventDefault();const url=$('url').value.trim();if(!validUrl(url)){$('notice').textContent='Enter a valid HTTPS URL.';return;}const name=$('name').value.trim();const p={slug:editing===null?'local-'+Date.now():data[editing].slug,name,url,description:$('description').value.trim(),tags:$('tags').value.split(',').map(t=>t.trim()).filter(Boolean),visible:$('visible').checked,featured:$('featured').checked,status:'unverified'};if(editing===null)data.push(p);else data[editing]=p;save();reset();categories();render();manage();};
$('reset').onclick=reset;$('restore').onclick=()=>{if(confirm('Replace local changes with defaults?')){data=structuredClone(platforms);save();logActivity('Registry restored to defaults');reset();categories();render();manage();}};
$('export').onclick=()=>{logActivity('Registry exported');const blob=new Blob(['export const platforms = '+JSON.stringify(data,null,2)+';\n'],{type:'text/javascript'});const a=el('a');a.href=URL.createObjectURL(blob);a.download='platforms.js';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
categories();render();
async function loadStats(){try{const r=await fetch(worker+'/referrals/stats',{signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();stats=await r.json();try{const pr=await fetch(worker+'/referrals/platforms',{signal:AbortSignal.timeout(8000)});if(pr.ok)trackedSlugs=new Set((await pr.json()).map(p=>p.slug));}catch{}online=true;render();const total=stats.clicks.reduce((s,x)=>s+Number(x.clicks),0);$('stats').textContent='Recorded clicks: '+total+' · '+stats.clicks.map(x=>x.slug+': '+x.clicks).join(' | ');}catch{$('stats').textContent='Shared analytics unavailable; direct links remain available.';}}
loadStats();

const rewardKey='akash-referral-rewards-v1';
let rewards=[];try{rewards=JSON.parse(localStorage.getItem(rewardKey))||[];}catch{}
function renderRewards(){
 const select=$('reward-platform');select.replaceChildren(...data.map(p=>new Option(p.name,p.slug)));
 const ledger=$('ledger');ledger.replaceChildren();
 for(const item of rewards){const row=el('p',item.name+' · '+item.amount+' '+item.currency+' · '+item.status+' · '+item.date+' ');const del=el('button','Remove');del.onclick=()=>{rewards=rewards.filter(x=>x.id!==item.id);persistRewards();};row.append(del);ledger.append(row);}
}
function persistRewards(){logActivity('Reward ledger updated');try{localStorage.setItem(rewardKey,JSON.stringify(rewards));$('notice').textContent='Reward ledger saved locally.';}catch{$('notice').textContent='Unable to save reward ledger.';}renderRewards();}
$('reward').onsubmit=e=>{e.preventDefault();const p=data.find(x=>x.slug===$('reward-platform').value),amount=Number($('amount').value);if(!p||!Number.isFinite(amount)||amount<0)return;rewards.push({id:Date.now(),name:p.name,amount,currency:$('currency').value,status:$('reward-status').value,date:new Date().toISOString().slice(0,10)});persistRewards();$('amount').value='';};
renderRewards();

mountActivityLog();
