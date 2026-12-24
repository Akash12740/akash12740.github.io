/* Control Center 2.0: local orchestration, memory and review. No remote AI. */
(()=>{'use strict';
const KEY='akash-control-center-v2', LIMIT=100;
const fresh=()=>({version:2,history:[],approvals:[],preferences:{},monitor:{enabled:false,minutes:30,last:null},sequence:0});
let state=fresh(),busy=false,monitorBusy=false;
try{const raw=JSON.parse(localStorage.getItem(KEY)||'null');if(raw?.version===2)state={...fresh(),...raw};}catch(e){console.warn('Control Center memory unavailable',e)}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch(e){console.warn('Control Center storage unavailable',e);return false}};
const id=()=>Date.now().toString(36)+'-'+(++state.sequence).toString(36);
const now=()=>new Date().toISOString();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const specialists={
 'career-preparation':{name:'Application Draft Agent',mode:'draft'},
 'career-research':{name:'Career Research Agent',mode:'inspect'},
 'career-readiness':{name:'Application Readiness Agent',mode:'inspect'},
 'career-interview':{name:'Interview Agent',mode:'inspect'},
 'career-followup':{name:'Follow-up Agent',mode:'inspect'},
 'career-analytics':{name:'Career Analytics Agent',mode:'inspect'},
 'career-discovery':{name:'Public Discovery Agent',mode:'inspect'},
 'career-match':{name:'Career Matching Agent',mode:'inspect'},
 'career-report':{name:'Career Pipeline Agent',mode:'inspect'},
 'website-data':{name:'Website Data Agent',mode:'inspect'},
 'analytics-local':{name:'Analytics Agent',mode:'inspect'},
 'accessibility-local':{name:'Accessibility Agent',mode:'inspect'},
 'testing-local':{name:'Testing Agent',mode:'inspect'},
 'report-local':{name:'Report Agent',mode:'inspect'},
 'site-audit':{name:'Website Manager',mode:'inspect'},
 'seo-audit':{name:'SEO Auditor',mode:'inspect'},
 'dev-audit':{name:'Developer Agent',mode:'inspect'},
 'lead-review':{name:'Lead Organizer',mode:'inspect'},
 'content-draft':{name:'Content Creator',mode:'draft'},
 'lesson-draft':{name:'Math & AI Educator',mode:'draft'}
};
function plan(command){
 const q=String(command||'').trim(), lower=q.toLowerCase();
 const base=window.AkashAgentSystem.plan(q);
 const careerOnly=/career|job|internship|freelanc|opportunit|application|interview|follow.?up/.test(lower)&&!/(website|site|seo|content|lead|developer|lesson|audit)/.test(lower);
 const steps=(careerOnly?[]:base.steps).map(s=>({id:s.id,name:s.name,objective:s.objective,mode:specialists[s.id]?.mode||'inspect'}));
 const add=(id,objective)=>{if(!steps.some(s=>s.id===id))steps.push({id,name:specialists[id].name,objective,mode:'inspect'})};
 if(/website data|site data|fetch|content inventory|website content|site content|full website|website audit|site audit/.test(lower)){
  steps.unshift({id:'website-data',name:specialists['website-data'].name,objective:'Fetch public website pages once and share the snapshot.',mode:'inspect'});
 }
 if(/career|job|internship|freelanc|opportunit/.test(lower)&&/discover|find|search|source|feed|autopilot|full|complete/.test(lower))add('career-discovery','Load and rank public postings before reviewing saved opportunities.');
 if(/career|job|internship|freelanc|opportunit|application/.test(lower)){add('career-match','Rank saved opportunities by verified profile keywords.');add('career-report','Summarize the local application pipeline.');}
 if(/career|job|internship|freelanc|opportunit|application/.test(lower)){
  add('career-research','Flag potential warning signals in saved postings.');
  add('career-readiness','Check application preparation and profile gaps.');
  add('career-analytics','Summarize career pipeline stages.');
 }
 if(/discover|find|search|source|feed/.test(lower)&&/career|job|internship|freelanc|opportunit/.test(lower))add('career-discovery','Rank public feed postings for review.');
 if(/(draft|prepare|tailor|cover letter|autopilot)/.test(lower)&&/career|job|internship|freelanc|opportunit|application|resume/.test(lower))steps.push({id:'career-preparation',name:specialists['career-preparation'].name,objective:'Prepare local application drafts for review; never submit.',mode:'draft'});
 if(/interview/.test(lower))add('career-interview','Prepare interview questions for saved opportunities.');
 if(/follow.?up/.test(lower))add('career-followup','Prepare follow-up drafts for review.');
 if(/analytics|statistics|metrics/.test(lower))add('analytics-local','Summarize local workspace counts.');
 if(/accessibility|a11y/.test(lower))add('accessibility-local','Check basic homepage accessibility indicators.');
 if(/testing|test suite|functional test/.test(lower))add('testing-local','Run local read-only smoke checks.');
 if(/report|summary/.test(lower))add('report-local','Summarize recent execution history.');
 return {id:id(),goal:q,created:now(),steps,reason:careerOnly?'Career specialists selected for the requested workflow.':base.reason};
}
function summarize(results){return {completed:results.filter(r=>r.status==='Completed').length,review:results.filter(r=>r.status==='Review needed').length,failed:results.filter(r=>r.status==='Failed').length};}
async function execute(command,handlers,emit=()=>{}){
 if(busy)throw Error('Another Main Agent run is active.');
 if(!String(command).trim())throw Error('Enter a command.');
 busy=true;
 const p=plan(command), results=[], shared={};emit({type:'plan',plan:{...p,steps:p.steps.map(s=>({...s,risk:s.mode==='draft'?'Local draft only':'Read-only'}))}});
 try{
  for(let i=0;i<p.steps.length;i++){
   const s=p.steps[i];emit({type:'start',index:i,step:s});
   let result;
   try{
    if(typeof handlers[s.id]!=='function')throw Error('No registered handler');
    // A single bounded retry for read-only checks; never repeat draft creation.
    let value,attempts=0;
    for(;;){attempts++;try{value=await handlers[s.id]({goal:p.goal,results:results.slice(),step:s,runId:p.id,shared});break}catch(e){if(s.mode!=='inspect'||attempts>=2)throw e;}}
    result={agent:s.name,id:s.id,status:value?.issues?'Review needed':'Completed',summary:value?.summary||'No summary returned.',attempts,details:value?.pages?{pages:value.pages.map(({text,...rest})=>rest)}:value};
   }catch(e){result={agent:s.name,id:s.id,status:'Failed',summary:String(e.message||e)}}
   results.push(result);emit({type:'result',index:i,step:s,result});
  }
  const counts=summarize(results), report={id:p.id,goal:p.goal,created:p.created,finished:now(),steps:p.steps,results,...counts};
  report.summary=counts.completed+' completed · '+counts.review+' need review · '+counts.failed+' failed.';
  state.history.unshift(report);state.history=state.history.slice(0,LIMIT);
  if(counts.review||counts.failed)state.approvals.unshift({id:id(),runId:report.id,title:'Review findings: '+p.goal,created:now(),status:'Pending',notes:results.filter(r=>r.status!=='Completed').map(r=>r.agent+': '+r.summary).join('\n')});
  if(p.steps.some(s=>s.mode==='draft')&&counts.completed) addReview(report.id);
  state.approvals=state.approvals.slice(0,LIMIT);save();refresh();emit({type:'complete',report});return report;
 }finally{busy=false;refresh()}
}
function decide(approvalId,status){
 const a=state.approvals.find(x=>x.id===approvalId);if(!a||a.status!=='Pending'||!['Approved','Rejected'].includes(status))return;
 a.status=status;a.decided=now();save();refresh();
}
function addReview(runId){
 const r=state.history.find(x=>x.id===runId);if(!r)return;
 if(state.approvals.some(a=>a.runId===runId&&a.status==='Pending'))return;
 state.approvals.unshift({id:id(),runId,title:'Review report: '+r.goal,created:now(),status:'Pending',notes:r.results.map(x=>x.agent+': '+x.summary).join('\n')});state.approvals=state.approvals.slice(0,LIMIT);save();refresh();
}
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='akash-control-center-v2.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function refresh(){
 const el=document.getElementById('cc2-content');if(!el)return;
 const pending=state.approvals.filter(a=>a.status==='Pending').length;
 el.innerHTML='<div class="cc2-stats"><div><b>'+state.history.length+'</b><small>Saved runs</small></div><div><b>'+pending+'</b><small>Pending reviews</small></div><div><b>'+(state.monitor.enabled?'On':'Off')+'</b><small>Open-tab monitoring</small></div></div>'+
 '<h2>Execution history</h2><p class="panel-copy">Last '+LIMIT+' runs on this browser. Reports are local, not shared with the team.</p>'+
 (state.history.length?state.history.map(r=>'<details class="cc2-entry"><summary>'+esc(r.goal)+' · '+esc(r.finished)+'</summary><p>'+esc(r.summary)+'</p>'+r.results.map(x=>'<p><strong>'+esc(x.agent)+'</strong> — '+esc(x.status)+' · '+esc(x.summary)+'</p>'+(x.details?.postings||x.details?.list||x.details?.stages||x.details?.drafts?'<details><summary>Specialist findings</summary><pre>'+esc(JSON.stringify(x.details,null,2))+'</pre></details>':'')+(x.details?.pages?'<details><summary>Website page inventory</summary>'+x.details.pages.map(p=>'<p>'+esc(p.path)+' · '+esc(p.title||p.error||'')+' · '+esc(p.description||'')+'</p>').join('')+'</details>':'')).join('')+'<button class="outline-btn" data-cc2-review="'+esc(r.id)+'">Request review</button></details>').join(''):'<p>No runs yet.</p>')+
 '<h2>Approval queue</h2><p class="panel-copy">Decisions record review only; they do not publish or apply changes.</p>'+
 (state.approvals.length?state.approvals.map(a=>'<div class="cc2-entry"><strong>'+esc(a.title)+'</strong><p>'+esc(a.status)+' · '+esc(a.created)+'</p><pre>'+esc(a.notes)+'</pre>'+(a.status==='Pending'?'<button class="outline-btn" data-cc2-decision="Approved" data-id="'+esc(a.id)+'">Approve</button> <button class="outline-btn" data-cc2-decision="Rejected" data-id="'+esc(a.id)+'">Reject</button>':'')+'</div>').join(''):'<p>No reviews yet.</p>')+
 '<h2>Monitoring</h2><p class="panel-copy">Runs a read-only website, SEO and frontend check while this tab is open. Browsers may delay background timers. No alerts or checks run after closing the tab.</p><label><input type="checkbox" id="cc2-monitor" '+(state.monitor.enabled?'checked':'')+'> Enable open-tab monitoring</label><label>Interval (minutes) <select id="cc2-minutes">'+[15,30,60,120].map(n=>'<option '+(n===state.monitor.minutes?'selected':'')+'>'+n+'</option>').join('')+'</select></label><p>Last check: '+esc(state.monitor.last||'Never')+'</p>'+
 '<h2>Workspace preferences</h2><label for="cc2-pref">Local notes for future runs</label><textarea id="cc2-pref" rows="3">'+esc(state.preferences.notes||'')+'</textarea><button class="outline-btn" id="cc2-save-pref">Save notes</button><p class="panel-copy">Notes are stored for reference; rule-based agents do not interpret them automatically.</p>'+
 '<h2>Data controls</h2><button class="outline-btn" id="cc2-export">Export 2.0 memory</button> <button class="outline-btn" id="cc2-clear">Clear 2.0 memory</button>';
}
function mount(){
 const main=document.querySelector('main');if(!main)return;
 const section=document.createElement('section');section.className='view';section.id='view-cc2';section.innerHTML='<div class="page-heading"><div><div class="eyebrow">LOCAL WORKSPACE</div><h1>Control Center 2.0</h1><p>Execution history, approvals, monitoring and local memory.</p></div></div><div class="panel" id="cc2-content"></div>';main.insertBefore(section,main.querySelector('footer'));
 const nav=document.querySelector('.side-nav');if(nav){const a=document.createElement('a');a.href='#cc2';a.dataset.view='cc2';a.textContent='Control Center 2.0';nav.appendChild(a);}
 document.addEventListener('click',e=>{
  const review=e.target.closest('[data-cc2-review]'),decision=e.target.closest('[data-cc2-decision]');
  if(review)addReview(review.dataset.cc2Review);
  if(decision)decide(decision.dataset.id,decision.dataset.cc2Decision);
  if(e.target.id==='cc2-export')exportData();
  if(e.target.id==='cc2-save-pref'){state.preferences.notes=document.getElementById('cc2-pref').value;save();}
  if(e.target.id==='cc2-clear'&&confirm('Clear Control Center 2.0 history, reviews and preferences on this browser?')){state=fresh();save();refresh();}
 });
 document.addEventListener('change',e=>{
  if(e.target.id==='cc2-monitor'){state.monitor.enabled=e.target.checked;save();refresh();}
  if(e.target.id==='cc2-minutes'){state.monitor.minutes=Number(e.target.value);save();refresh();}
 });
 refresh();
}
async function monitor(){
 if(!state.monitor.enabled||busy||monitorBusy||!window.AkashCC2MonitorHandlers)return;
 if(state.monitor.last&&Date.now()-Date.parse(state.monitor.last)<state.monitor.minutes*60000)return;
 monitorBusy=true;
 try{await execute('Scheduled website SEO frontend audit',window.AkashCC2MonitorHandlers);state.monitor.last=now();save();refresh();}catch(e){console.warn('Monitor',e)}finally{monitorBusy=false}
}
window.AkashControlCenter2=Object.freeze({plan,execute,addReview,decide,exportData,getState:()=>JSON.parse(JSON.stringify(state))});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
setInterval(monitor,60000);
})();
