import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../assets/js/career-specialists.js',import.meta.url),'utf8');
function setup(jobs=[],profile={}){
 const window={AkashCareer:{getState:()=>({jobs,profile})}};
 const document={readyState:'loading',addEventListener(){}};
 vm.runInNewContext(source,{window,document});
 return window.AkashCareerSpecialists;
}
test('warning signals are advisory and identify payment requests',()=>{
 const a=setup([{title:'Developer',description:'Pay a fee to apply',notes:'',stage:'Saved'}]);
 const r=a.research();assert.equal(r.issues,true);assert.equal(r.postings[0].flags[0],'Upfront payment request');
});
test('readiness identifies missing verified profile',()=>{
 const r=setup().readiness();assert.equal(r.issues,true);assert.equal(r.missing.length,3);
});
test('follow-ups and interview drafts are limited to relevant stages',()=>{
 const a=setup([{title:'A',stage:'Applied'},{title:'B',stage:'Interview'},{title:'C',stage:'Saved'}]);
 assert.equal(a.followup().list.length,2);assert.equal(a.interview().list.length,1);assert.equal(a.analytics().stages.Saved,1);
});
