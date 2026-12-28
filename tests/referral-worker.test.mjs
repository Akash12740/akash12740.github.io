import test from 'node:test';
import assert from 'node:assert/strict';
import {referralFetch,referralScheduled} from '../cloudflare/referral-worker.mjs';
import {platforms} from '../referrals/platforms.js';
test('public registry and unknown redirect',async()=>{
 const env={};const req=p=>new Request('https://example.com'+p);
 const list=await (await referralFetch(req('/referrals/platforms'),env)).json();
 assert.equal(list.length,7);
 assert.equal((await referralFetch(req('/referrals/go/unknown'),env)).status,404);
});
test('registered redirect preserves destination even if analytics fails',async()=>{
 const r=await referralFetch(new Request('https://example.com/referrals/go/vetto'),{});
 assert.equal(r.status,302);assert.equal(r.headers.get('location'),platforms.find(p=>p.slug==='vetto').url);
});
test('scheduled checks persist results',async()=>{
 const old=globalThis.fetch;const writes=[];
 globalThis.fetch=async()=>new Response(null,{status:200});
 try{await referralScheduled({DB:{prepare(sql){return{bind(...args){return{async run(){writes.push(args)}}}}}}});assert.equal(writes.length,7);}finally{globalThis.fetch=old;}
});
