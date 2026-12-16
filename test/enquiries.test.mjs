import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { makeEnquiryHandler } from '../lib/enquiries.mjs';
import { authorized } from '../lib/access.mjs';

const url = 'https://agency.example';
const secret = 'ab'.repeat(32);
const env = {SITE_URL:url, NODE_ENV:'production', LEAD_RATE_SECRET:secret, VERCEL:'1'};
const standard = {
  name:'  Test Contact  ', email:'Test@example.com', business:'Sample Roofing',
  market:'Brooklyn', interest:'Five-page SEO sprint', website:'example.com',
  challenge:'We need more roof repair calls.', requestId:randomUUID(),
};
const req = (data, headers={}) => new Request(url+'/api/enquiries',{
  method:'POST',
  headers:{origin:url,'content-type':'application/json','x-vercel-forwarded-for':'203.0.113.5',...headers},
  body:JSON.stringify(data),
});
test('valid input is normalized, saved, and notifies once on a normal request',async()=>{
  let notifications = 0;
  const handle = makeEnquiryHandler({
    env, save:async(lead,buckets)=>{
      assert.equal(lead.name,'Test Contact');
      assert.equal(lead.email,'test@example.com');
      assert.equal(lead.website,'https://example.com/');
      assert.equal(buckets.length,2);
      assert.ok(buckets.every(x=>/^[a-f0-9]{64}$/.test(x.key)));
      return 'saved';
    }, notify:async(id)=>{ assert.equal(id,standard.requestId); notifications++; },
  });
  const r = await handle(req(standard));
  assert.equal(r.status,201);
  assert.deepEqual(await r.json(),{ok:true});
  assert.equal(notifications,1);
});
test('invalid, cross-origin, oversized and bot requests never write',async()=>{
  const handle = makeEnquiryHandler({env, save:async()=>assert.fail('should not write')});
  assert.equal((await handle(req({...standard,email:'wrong'}))).status,400);
  assert.equal((await handle(req({...standard,website:'javascript:alert(1)'}))).status,400);
  assert.equal((await handle(req(standard,{origin:'https://foreign.example'}))).status,403);
  assert.equal((await handle(req({...standard,challenge:'x'.repeat(13000)}))).status,413);
  assert.equal((await handle(req({...standard,fax:'bot'}))).status,200);
});
test('duplicate, throttled and unavailable requests return accurate states',async()=>{
  const make = (outcome) => makeEnquiryHandler({env,save:async()=>outcome,notify:async()=>assert.fail('should not notify')});
  assert.equal((await make('duplicate')(req(standard))).status,200);
  assert.equal((await make('limited')(req(standard))).status,429);
  assert.equal((await makeEnquiryHandler({env:{...env,LEAD_RATE_SECRET:''},save:async()=>assert.fail()})(req(standard))).status,503);
  assert.equal((await makeEnquiryHandler({env,save:async()=>{throw Error()}})(req(standard))).status,503);
});
test('team inbox requires its exact independent secret',()=>{
  const indexed = 'Basic ' + Buffer.from('team:'+secret).toString('base64');
  assert.equal(authorized(indexed,secret),true);
  assert.equal(authorized(indexed,'ac'.repeat(32)),false);
  assert.equal(authorized(null,secret),false);
  assert.equal(authorized('Basic '+Buffer.from('team:short').toString('base64'),'short'),false);
});
