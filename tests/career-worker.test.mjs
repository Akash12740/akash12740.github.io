import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {normalize, refresh} from '../cloudflare/career-worker.mjs';
test('normalizes and deduplicates public postings',()=>{
 const jobs=normalize([{id:1,position:' Engineer ',company:' A ',url:'https://example.com/job',description:'<p>Hello</p>  world'},{id:2,position:'Duplicate',url:'https://example.com/job'},{id:3,position:'Bad',url:'http://example.com'}]);
 assert.equal(jobs.length,1);assert.equal(jobs[0].title,'Engineer');assert.equal(jobs[0].description,'Hello world');
});
test('health and uninitialized feed',async()=>{
 const env={DB:{prepare(){return {async first(){return null}}}}};
 assert.equal((await worker.fetch(new Request('https://example.com/health'),env)).status,200);
 assert.equal((await worker.fetch(new Request('https://example.com/feed'),env)).status,503);
});
test('feed returns stored snapshot',async()=>{
 const env={DB:{prepare(){return {async first(){return {snapshot:'{"jobs":[]}'}}}}}};
 const res=await worker.fetch(new Request('https://example.com/feed'),env);
 assert.deepEqual(await res.json(),{jobs:[]});
});
test('refresh stores normalized snapshot',async()=>{
 const original=globalThis.fetch;let saved;
 try {
  globalThis.fetch=async()=>Response.json([{id:1,position:'Engineer',url:'https://example.com/job'}]);
  const env={DB:{prepare(){return {bind(value){saved=value;return {async run(){}}}}}}};
  assert.equal(await refresh(env),1);assert.equal(JSON.parse(saved).jobs[0].title,'Engineer');
 } finally {globalThis.fetch=original}
});
