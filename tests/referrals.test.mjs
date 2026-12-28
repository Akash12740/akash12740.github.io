import test from 'node:test';
import assert from 'node:assert/strict';
import {platforms} from '../referrals/platforms.js';
test('seven supplied referral platforms have unique slugs and HTTPS URLs',()=>{
 assert.equal(platforms.length,7);
 assert.equal(new Set(platforms.map(p=>p.slug)).size,7);
 for(const p of platforms){const u=new URL(p.url);assert.equal(u.protocol,'https:');assert.ok(!u.username&&!u.password);assert.ok(p.name&&p.tags.length&&p.visible);}
});
test('referral parameters are preserved',()=>{
 assert.equal(platforms.find(p=>p.slug==='vetto').url,'https://work.vetto.ai/opportunities?referral=oh7XHHkf');
 assert.equal(platforms.find(p=>p.slug==='atlas').url,'https://audit.atlascapture.io/?ref_id=6a6af9e3599b41a2a32669b8');
});
