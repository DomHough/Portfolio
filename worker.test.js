import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from './worker.js';
const {routes}=JSON.parse(fs.readFileSync('wrangler.json'));
for(const {pattern} of routes)for(const scheme of ['http','https']){
 test(scheme+' '+pattern,async()=>{
  const path='/path/test?x=abc&y=1';
  const r=await worker.fetch(new Request(scheme+'://'+pattern+path),{ASSETS:{fetch:()=>new Response('OK')}});
  if(pattern==='domhough.dev' && scheme==='https')assert.equal(await r.text(),'OK');
  else {assert.equal(r.status,301);assert.equal(r.headers.get('Location'),'https://domhough.dev'+path)}
 })
}
