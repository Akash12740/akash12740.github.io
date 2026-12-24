import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize} from '../scripts/refresh-career-feed.mjs';
test('filters invalid and duplicate postings',()=>{
 const j={id:1,position:'ML Intern',company:'Example',url:'https://remoteok.com/jobs/1',description:'<p>Python</p>'};
 const rows=normalize([{},j,j,{...j,id:2,url:'javascript:alert(1)'}]);
 assert.equal(rows.length,1);assert.equal(rows[0].type,'Internship');assert.equal(rows[0].description,'Python');
});
test('rejects invalid feed',()=>assert.throws(()=>normalize(null)));
