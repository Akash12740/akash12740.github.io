const key='akash-referral-activity-v1';
let entries=[];
try { const saved=JSON.parse(localStorage.getItem(key)||'[]'); if(Array.isArray(saved)) entries=saved.slice(0,200); } catch {}
function persist(){try{localStorage.setItem(key,JSON.stringify(entries));}catch{}}
export function logActivity(action){
 entries.unshift({time:new Date().toISOString(),action:String(action).slice(0,100)});
 entries=entries.slice(0,200);persist();render();
}
function render(){
 const list=document.getElementById('activity-log');if(!list)return;
 list.replaceChildren();
 if(!entries.length){list.textContent='No local activity yet.';return;}
 const table=document.createElement('table');
 const head=document.createElement('tr');
 for(const label of ['Time (local)','Activity']){const th=document.createElement('th');th.textContent=label;head.append(th);}table.append(head);
 for(const entry of entries){const tr=document.createElement('tr');for(const value of [new Date(entry.time).toLocaleString(),entry.action]){const td=document.createElement('td');td.textContent=value;tr.append(td);}table.append(tr);}list.append(table);
}
export function mountActivityLog(){
 render();
 document.getElementById('export-logs').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(entries,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='referral-activity.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 document.getElementById('clear-logs').onclick=()=>{if(confirm('Clear local activity logs?')){entries=[];persist();render();}};
}
