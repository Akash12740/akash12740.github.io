/* Career specialists: deterministic, local, advisory only. */
(()=>{'use strict';
const state=()=>window.AkashCareer.getState();
const jobs=()=>state().jobs;
const norm=s=>String(s||'').toLowerCase();
const flags=j=>{
 const s=norm(j.title+' '+j.description+' '+j.notes);
 const rules=[['Upfront payment request',/upfront (fee|payment)|pay (a |the )?(fee|deposit)|registration fee/],['Sensitive information request',/bank password|otp|one.time password|credit card details/],['Unusual payment method',/gift cards?|crypto(currency)? payment/],['Urgency language',/act now|immediate payment|limited time offer/]];
 return rules.filter(([,re])=>re.test(s)).map(([label])=>label);
};
const research=()=>{const list=jobs().map(j=>({title:j.title,company:j.company,url:j.url,flags:flags(j)}));return {summary:list.length+' postings reviewed; '+list.filter(j=>j.flags.length).length+' with warning signals. Keyword flags are not proof of fraud; verify independently.',issues:list.some(j=>j.flags.length>0),postings:list}};
const readiness=()=>{const s=state();const missing=['skills','summary','experience'].filter(k=>!String(s.profile[k]||'').trim());const list=s.jobs.filter(j=>['Review','Ready'].includes(j.stage)).map(j=>({title:j.title,company:j.company,stage:j.stage,flags:flags(j),missing:!j.description?'Job description missing':null}));return {summary:list.length+' applications in review/ready; '+missing.length+' profile fields missing. No applications submitted.',issues:missing.length>0||list.some(j=>j.flags.length||j.missing),missing,list}};
const interview=()=>{const list=jobs().filter(j=>j.stage==='Interview').map(j=>({title:j.title,company:j.company,questions:['Describe a relevant project and your contribution.','How would you approach a challenge in this role?','What questions do you have about the team?'],preparation:'Review the posting, prepare truthful examples and confirm interview details.'}));return {summary:list.length+' interview-stage opportunities. Prepare role-specific examples and confirm scheduling manually.',issues:false,list}};
const followup=()=>{const list=jobs().filter(j=>j.stage==='Applied'||j.stage==='Interview').map(j=>({title:j.title,company:j.company,stage:j.stage,draft:'Hello, I am following up on the '+j.title+' opportunity'+(j.company?' at '+j.company:'')+'. Please let me know if there are any updates or further information I can provide. Thank you.'}));return {summary:list.length+' follow-up drafts prepared for review; no messages sent.',issues:false,list}};
const analytics=()=>{const s=state();const stages={};s.jobs.forEach(j=>stages[j.stage]=(stages[j.stage]||0)+1);return {summary:s.jobs.length+' saved opportunities. '+Object.entries(stages).map(([k,v])=>k+': '+v).join(' · '),issues:false,stages}};
window.AkashCareerSpecialists=Object.freeze({research,readiness,interview,followup,analytics});
})();