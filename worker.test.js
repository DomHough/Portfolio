import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';
const domains=['domhough.dev','domhough.com','domhough.co.uk','dominicrollasonhough.com','dominicrollasonhough.co.uk'];
for(const pattern of domains.flatMap(domain=>[domain,'www.'+domain]))for(const scheme of ['http','https']){
 test(scheme+' '+pattern,async()=>{
  const path='/path/test?x=abc&y=1';
  const r=await worker.fetch(new Request(scheme+'://'+pattern+path),{ASSETS:{fetch:()=>new Response('OK')}});
  if(pattern==='domhough.dev' && scheme==='https')assert.equal(await r.text(),'OK');
  else {assert.equal(r.status,301);assert.equal(r.headers.get('Location'),'https://domhough.dev'+path)}
 })
}
