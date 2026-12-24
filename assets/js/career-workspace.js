/* Career workspace: local, deterministic; no credentials or remote submissions. */
(()=>{'use strict';
const KEY='akash-career-v1';
const stages=['Saved','Review','Ready','Applied','Interview','Offer','Closed'];
const blank=()=>({jobs:[],profile:{skills:'',keywords:'',summary:'',experience:''},log:[]});
let db=blank();
try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&Array.isArray(x.jobs))db={...blank(),...x};}catch(e){console.warn(e)}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){alert('Storage unavailable or full. Export your data before leaving.');return false}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const words=s=>[...new Set(String(s||'').toLowerCase().split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean))];
const norm=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
function url(s){try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
function score(j,p=db.profile){const text=norm(j.title+' '+j.description);const terms=words(p.skills+';'+p.keywords);const hits=terms.filter(t=>text.includes(t));return {score:terms.length?Math.round(100*hits.length/terms.length):0,hits,terms:terms.length}}
function log(action){db.log.unshift({time:new Date().toISOString(),action});db.log=db.log.slice(0,200)}
function add(input,shouldRender=true){const link=url(input.url);if(!input.title?.trim()||!link)throw Error('A title and valid HTTP(S) URL are required.');if(db.jobs.some(j=>url(j.url)===link))throw Error('This job URL is already saved.');const j={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),title:input.title.trim(),company:String(input.company||''),url:link,description:String(input.description||''),type:input.type||'Job',stage:'Saved',created:new Date().toISOString(),notes:''};db.jobs.unshift(j);log('Saved '+j.title);save();if(shouldRender)render();return j}
function resume(j){
 const terms=words(db.profile.skills+';'+db.profile.keywords);
 const bullets=String(db.profile.experience||'').split(/\n/).map(x=>x.trim()).filter(Boolean);
 const ranked=bullets.map((b,i)=>({b,i,n:terms.filter(t=>norm(b).includes(t)&&norm(j.title+' '+j.description).includes(t)).length})).sort((a,b)=>b.n-a.n||a.i-b.i);
 return 'TAILORED RESUME TEXT — review before use\n\nTarget: '+j.title+'\n\nProfessional summary\n'+(db.profile.summary||'[Add verified summary]')+'\n\nRelevant experience\n'+(ranked.map(x=>'- '+x.b).join('\n')||'[Add verified experience bullets in your profile]')+'\n\nRelevant skills\n'+(score(j).hits.join(', ')||'[No matching skills identified]')+'\n\nOnly supplied experience is reordered; no qualifications are invented.';
}
function draft(j){const match=score(j);return 'Application draft — verify all claims before sending\n\nRole: '+j.title+'\nCompany: '+(j.company||'[Company]')+'\n\nRelevant profile summary:\n'+(db.profile.summary||'[Add your verified professional summary]')+'\n\nMatching skills to highlight (verify against your resume): '+(match.hits.join(', ')||'[No matches identified]')+'\n\nCover letter draft:\nDear Hiring Team,\nI am interested in the '+j.title+' opportunity'+(j.company?' at '+j.company:'')+'. '+(db.profile.summary||'[Add a verified summary of your experience.]')+'\n[Add a specific, truthful example relevant to the role.]\nThank you for your consideration.\n\nResume tailoring checklist:\n- Review the job description and reorder relevant verified experience.\n- Include relevant terms only where supported by your actual experience.\n- Add measurable outcomes only when verified.\n- Check contact details and export your revised resume.\n\nJob description:\n'+(j.description||'[Paste the job description]')}
let feed=[],feedStatus='Loading public feed…';
const FEED_KEY='akash-public-worker-url';
function workerUrl(){try{return localStorage.getItem(FEED_KEY)??'https://akash12740-github-io.aksainibits.workers.dev'}catch{return ''}}
function setWorkerUrl(value){
 const v=String(value||'').trim();
 if(!v){localStorage.setItem(FEED_KEY,'');return}
 const u=new URL(v);
 if(u.protocol!=='https:'||!u.hostname.endsWith('.workers.dev')||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash)throw Error('Enter the public https://…workers.dev origin only.');
 localStorage.setItem(FEED_KEY,u.origin);
}
async function loadFeed(){
 const origin=workerUrl();const sources=origin?[origin+'/feed','assets/data/career-feed.json']:['assets/data/career-feed.json'];
 feed=[];feedStatus='Feed unavailable.';
 for(const source of sources){try{const r=await fetch(source,{cache:'no-cache',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('HTTP '+r.status);const x=await r.json();if(!Array.isArray(x.jobs)||!x.jobs.length)throw Error('Empty feed');feed=x.jobs.filter(j=>j&&j.id&&j.title&&url(j.url));if(!feed.length)throw Error('No valid postings');feedStatus=(source.startsWith('https:')?'Worker':'GitHub snapshot')+' · '+(x.updated||'date unknown');break;}catch(e){feedStatus='Feed unavailable: '+e.message;}}
 const el=$('career-feed');if(el)el.innerHTML=feedMarkup();
}
function feedMarkup(){
 const ranked=feed.map(j=>({j,m:score(j)})).sort((a,b)=>b.m.score-a.m.score).slice(0,100);
 return '<h2>Public remote job feed</h2><label>Public Cloudflare Worker URL (optional)</label><input id="career-worker-url" placeholder="https://your-worker.your-name.workers.dev" value="'+esc(workerUrl())+'"><button class="outline-btn" id="career-worker-save">Save feed URL</button><p>The GitHub snapshot is used automatically if the Worker is unavailable. Public postings only; no Gmail connection.</p><p>Source: <a href="https://remoteok.com/" target="_blank" rel="noopener noreferrer">Remote OK</a>. '+esc(feedStatus)+' Showing up to 100, ranked by profile keywords. Verify availability on the source.</p><button class="outline-btn" id="career-save-top">Save top 10 unsaved matches</button><p id="career-feed-message" role="status"></p>'+ranked.map(({j,m})=>'<p><a href="'+esc(url(j.url))+'" target="_blank" rel="noopener noreferrer">'+esc(j.title)+'</a> · '+esc(j.company)+' · '+m.score+'% <button class="outline-btn" data-career-import="'+esc(j.id)+'">Save</button></p>').join('');
}
function searchLinks(){
 const q=encodeURIComponent(db.profile.keywords||'remote AI machine learning');
 const links=[['LinkedIn','https://www.linkedin.com/jobs/search/?keywords='+q+'&f_WT=2'],['Indeed','https://www.indeed.com/jobs?q='+q+'&l=Remote'],['Wellfound','https://wellfound.com/jobs'],['Upwork','https://www.upwork.com/nx/search/jobs/?q='+q],['Naukri','https://www.naukri.com/'],['Remote OK','https://remoteok.com/']];
 return '<h2>Discover opportunities</h2><p>Open a portal to search. Add verified postings below. These links do not connect accounts or automatically collect jobs.</p>'+links.map(([name,link])=>'<p><a target="_blank" rel="noopener noreferrer" href="'+esc(link)+'">'+esc(name)+' ↗</a></p>').join('');
}
function render(){const el=$('career-content');if(!el)return;const ranked=db.jobs.map(j=>({j,m:score(j)})).sort((a,b)=>b.m.score-a.m.score);el.innerHTML='<p class="panel-copy">Local workspace only. Do not store passwords, private documents or sensitive data. No automatic applications or email sending.</p><h2>Profile for matching</h2><label>Verified skills (comma separated)</label><input id="career-skills" value="'+esc(db.profile.skills)+'"><label>Target keywords (comma separated)</label><input id="career-keywords" value="'+esc(db.profile.keywords)+'"><label>Verified professional summary</label><textarea id="career-summary">'+esc(db.profile.summary)+'</textarea><label>Verified experience bullets (one per line)</label><textarea id="career-experience">'+esc(db.profile.experience||'')+'</textarea><button class="outline-btn" id="career-save-profile">Save profile</button>'+searchLinks()+'<div id="career-feed">'+feedMarkup()+'</div><h2>Opportunity intake</h2><label>Job title</label><input id="career-title"><label>Company</label><input id="career-company"><label>Posting URL</label><input id="career-url" type="url"><label>Type</label><select id="career-type"><option>Job</option><option>Internship</option><option>Freelance</option></select><label>Job description</label><textarea id="career-description"></textarea><button class="primary-btn" id="career-add">Save opportunity</button><p id="career-message" role="status"></p><h2>Pipeline ('+db.jobs.length+')</h2><p>Ranked by keyword overlap, not a hiring probability. Applied status is a manual record, not a submission.</p>'+ranked.map(({j,m})=>'<details class="cc2-entry"><summary>'+esc(j.title)+' · '+esc(j.company)+' · '+m.score+'% · '+esc(j.stage)+'</summary><p><a target="_blank" rel="noopener noreferrer" href="'+esc(url(j.url))+'">Open posting ↗</a></p><p>Matched terms: '+esc(m.hits.join(', ')||'None')+'</p><label>Stage</label><select data-career-stage="'+esc(j.id)+'">'+stages.map(s=>'<option '+(s===j.stage?'selected':'')+'>'+s+'</option>').join('')+'</select><label>Notes</label><textarea data-career-notes="'+esc(j.id)+'">'+esc(j.notes)+'</textarea><button class="outline-btn" data-career-note="'+esc(j.id)+'">Save notes</button> <button class="outline-btn" data-career-draft="'+esc(j.id)+'">Prepare application draft</button> <button class="outline-btn" data-career-resume="'+esc(j.id)+'">Tailor resume text</button> <button class="outline-btn" data-career-delete="'+esc(j.id)+'">Delete</button><pre data-career-output="'+esc(j.id)+'" style="white-space:pre-wrap"></pre></details>').join('')+'<h2>Activity</h2>'+db.log.slice(0,30).map(x=>'<p>'+esc(x.time)+' · '+esc(x.action)+'</p>').join('')+'<button class="outline-btn" id="career-export">Export career data</button> <label>Restore exported workspace <input id="career-import" type="file" accept=".json,application/json"></label>'}
function mount(){const main=document.querySelector('main'),nav=document.querySelector('.side-nav');if(!main||!nav)return;const section=document.createElement('section');section.className='view';section.id='view-career';section.innerHTML='<div class="page-heading"><div><div class="eyebrow">CAREER WORKSPACE</div><h1>Career Autopilot</h1><p>Opportunity intake, matching and application preparation.</p></div></div><div class="panel" id="career-content"></div>';main.insertBefore(section,main.querySelector('footer'));const a=document.createElement('a');a.href='#career';a.dataset.view='career';a.textContent='Career Autopilot';nav.appendChild(a);render();loadFeed();
document.addEventListener('click',e=>{const t=e.target;try{
if(t.id==='career-worker-save'){setWorkerUrl($('career-worker-url').value);feed=[];feedStatus='Loading public feed…';$('career-feed').innerHTML=feedMarkup();loadFeed();return}
if(t.id==='career-save-top'){const candidates=feed.map(j=>({j,m:score(j)})).sort((a,b)=>b.m.score-a.m.score).filter(({j})=>!db.jobs.some(x=>url(x.url)===url(j.url))).slice(0,10);let count=0;for(const {j} of candidates){try{add(j,false);count++}catch(e){console.warn(e)}}render();const msg=$('career-feed-message');if(msg)msg.textContent=count+' opportunities saved for review.';return}
if(t.dataset.careerImport){const j=feed.find(x=>x.id===t.dataset.careerImport);if(j)add(j);return}
if(t.id==='career-save-profile'){db.profile={skills:$('career-skills').value,keywords:$('career-keywords').value,summary:$('career-summary').value,experience:$('career-experience').value};log('Updated matching profile');save();render();return}
if(t.id==='career-add'){add({title:$('career-title').value,company:$('career-company').value,url:$('career-url').value,type:$('career-type').value,description:$('career-description').value});return}
const j=db.jobs.find(x=>[t.dataset.careerNote,t.dataset.careerDraft,t.dataset.careerResume,t.dataset.careerDelete].includes(x.id));if(j){if(t.dataset.careerNote){j.notes=document.querySelector('[data-career-notes="'+j.id+'"]').value;log('Updated notes: '+j.title);save()}if(t.dataset.careerDraft){document.querySelector('[data-career-output="'+j.id+'"]').textContent=draft(j);log('Prepared draft: '+j.title);save()}if(t.dataset.careerResume){document.querySelector('[data-career-output="'+j.id+'"]').textContent=resume(j);log('Tailored resume: '+j.title);save()}if(t.dataset.careerDelete&&confirm('Delete this opportunity?')){db.jobs=db.jobs.filter(x=>x.id!==j.id);log('Deleted '+j.title);save();render()}return}
if(t.id==='career-export'){const b=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='career-workspace.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
}catch(err){if($('career-message'))$('career-message').textContent=err.message}});
document.addEventListener('change',async e=>{
if(e.target.id==='career-import'){
 const file=e.target.files?.[0];if(!file)return;
 try{
  if(file.size>5000000)throw Error('Backup exceeds 5 MB.');
  const raw=JSON.parse(await file.text());
  if(!raw||!Array.isArray(raw.jobs)||!raw.profile||!Array.isArray(raw.log))throw Error('Invalid career backup.');
  const profile={};for(const k of ['skills','keywords','summary','experience'])profile[k]=String(raw.profile[k]||'').slice(0,50000);
  const seen=new Set(), jobs=raw.jobs.slice(0,5000).map((j,i)=>{
   const link=url(j.url);if(!link||!j.title||seen.has(link))throw Error('Invalid or duplicate posting URL.');seen.add(link);
   return {id:'restored-'+Date.now()+'-'+i,title:String(j.title).slice(0,250),company:String(j.company||'').slice(0,200),url:link,description:String(j.description||'').slice(0,50000),type:['Job','Internship','Freelance'].includes(j.type)?j.type:'Job',stage:stages.includes(j.stage)?j.stage:'Saved',created:String(j.created||''),notes:String(j.notes||'').slice(0,50000)};
  });
  if(!confirm('Replace this browser’s career workspace with the backup?'))return;
  const old=db;db={profile,jobs,log:raw.log.slice(0,199).map(x=>({time:String(x.time||''),action:String(x.action||'').slice(0,500)}))};log('Restored career backup');if(!save())db=old;render();
 }catch(err){alert('Restore failed: '+err.message)}finally{e.target.value=''}
 return;
}
if(e.target.dataset.careerStage){const j=db.jobs.find(x=>x.id===e.target.dataset.careerStage);if(j&&stages.includes(e.target.value)){j.stage=e.target.value;log('Stage: '+j.title+' → '+j.stage);save();render()}}});
}
function report(){return {summary:db.jobs.length+' saved opportunities; '+db.jobs.filter(j=>j.stage==='Applied').length+' marked applied manually.',issues:false}}
function match(){const ranked=db.jobs.map(j=>({title:j.title,company:j.company,...score(j)})).sort((a,b)=>b.score-a.score);return {summary:ranked.length?ranked.slice(0,5).map(x=>x.title+' ('+x.score+'%)').join('; '):'No opportunities saved. Add postings in Career Autopilot.',issues:!ranked.length}}
function discover(){
 const ranked=feed.map(j=>({...j,match:score(j)})).sort((a,b)=>b.match.score-a.match.score).slice(0,100);
 return {summary:ranked.length+' public postings ranked. '+feedStatus+' Verify eligibility and availability on source.',issues:!ranked.length,postings:ranked.map(j=>({title:j.title,company:j.company,url:j.url,type:j.type,score:j.match.score,source:j.source})),updated:feedStatus};
}
window.AkashCareer=Object.freeze({add,score,draft,resume,report,match,loadFeed,discover,getState:()=>JSON.parse(JSON.stringify(db))});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();