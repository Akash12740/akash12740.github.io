/* Akash Agent System
 * Main Agent: plans, routes, delegates, supervises and synthesizes.
 * Subagents: deterministic browser-side specialists. No network AI/API calls.
 * The orchestrator receives capabilities as handlers; it never receives secrets.
 */
(()=>{'use strict';
const definitions={
 website:{id:'site-audit',name:'Website Manager',keywords:['website','site','page','link','broken','availability','navigation','audit'],objective:'Check published page availability and navigation targets.',deliverable:'Page availability report',risk:'Read-only inspection'},
 seo:{id:'seo-audit',name:'SEO Auditor',keywords:['seo','search','metadata','title','description','heading','alt text','accessibility'],objective:'Inspect homepage metadata and basic content structure.',deliverable:'SEO checklist',risk:'Read-only inspection'},
 content:{id:'content-draft',name:'Content Creator',keywords:['blog','article','content','project description','social','post','write','draft'],objective:'Prepare a structured content draft for human review.',deliverable:'Editable content draft',risk:'Draft only; no publishing'},
 leads:{id:'lead-review',name:'Lead Organizer',keywords:['lead','enquiry','inquiry','client','follow up','follow-up','pipeline'],objective:'Summarize locally stored lead statuses and priorities.',deliverable:'Lead summary',risk:'Uses local browser data only'},
 developer:{id:'dev-audit',name:'Developer Agent',keywords:['developer','code','javascript','css','frontend','debug','technical','performance'],objective:'Check local browser and frontend readiness.',deliverable:'Frontend diagnostic checklist',risk:'Read-only diagnostics'},
 educator:{id:'lesson-draft',name:'Math & AI Educator',keywords:['math','mathematics','lesson','quiz','teaching','education','curriculum','tutor'],objective:'Create a structured lesson and formative assessment outline.',deliverable:'Lesson outline',risk:'Draft only; verify solutions before use'}
};
const unique=xs=>[...new Set(xs)];
function plan(command){
 const q=String(command||'').toLowerCase();
 let selected=[];
 const add=id=>{if(!selected.includes(id))selected.push(id)};
 // Explicit broad audit requests are routed to the three audit specialists.
 if(/(full|complete|overall|comprehensive).*(audit|check|review)|(audit|check|review).*(website|site|everything|all)/.test(q)){
  add('website');add('seo');add('developer');
 }
 for(const [id,agent] of Object.entries(definitions)){
  if(agent.keywords.some(word=>q.includes(word)))add(id);
 }
 if(/\b(all agents|everything|full workspace|all systems)\b/.test(q))Object.keys(definitions).forEach(add);
 if(!selected.length){add('website');}
 const steps=selected.map(id=>({agent:id,...definitions[id]}));
 return {goal:String(command).trim(),steps,reason:selected.length===1?'One specialist matches the request.':'The request spans multiple responsibilities; specialists are sequenced to avoid overlapping work.'};
}
async function execute(command,handlers,emit){
 const planResult=plan(command);
 emit?.({type:'plan',plan:planResult});
 const results=[];
 for(let i=0;i<planResult.steps.length;i++){
  const step=planResult.steps[i];
  emit?.({type:'start',step,index:i,total:planResult.steps.length});
  const handler=handlers[step.id];
  if(typeof handler!=='function'){
   const missing={agent:step.name,status:'Unavailable',summary:'No local capability handler was registered.'};
   results.push(missing);emit?.({type:'result',step,result:missing,index:i});continue;
  }
  try{
   const value=await handler();
   const result={agent:step.name,status:value?.issues?'Review needed':'Completed',summary:value?.summary||'Agent completed without a summary.',details:value};
   results.push(result);emit?.({type:'result',step,result,index:i});
  }catch(error){
   const result={agent:step.name,status:'Failed',summary:error?.message||'Unknown local execution error.'};
   results.push(result);emit?.({type:'result',step,result,index:i});
  }
 }
 const completed=results.filter(x=>x.status==='Completed').length;
 const review=results.filter(x=>x.status==='Review needed').length;
 const failed=results.filter(x=>x.status==='Failed'||x.status==='Unavailable').length;
 const report={goal:planResult.goal,planned:planResult.steps.length,completed,review,failed,results,summary:completed+' completed · '+review+' need review · '+failed+' failed or unavailable.'};
 emit?.({type:'complete',report});
 return report;
}
window.AkashAgentSystem=Object.freeze({definitions,plan,execute});
})();