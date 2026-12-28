import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
test('referral browser modules parse',()=>{
 for(const file of ['referrals/hub.js','referrals/activity-log.js','referrals/platforms.js']){
  const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:readFileSync(file,'utf8'),encoding:'utf8'});
  assert.equal(result.status,0,file+': '+result.stderr);
 }
});
test('static fallback includes all referral links',async()=>{
 const html=readFileSync('referrals/index.html','utf8');
 const {platforms}=await import('../referrals/platforms.js');
 for(const p of platforms.filter(p=>p.visible)) assert.ok(html.includes(p.url),p.name);
});
