import test from 'node:test';
import assert from 'node:assert/strict';
import { api,apiUrl,ApiError } from '../lib/api/index.js';
import { datePKT,timeLabel,absolutePKT,canComplete } from '../lib/format/index.js';
import { slotRange,wholePKR } from '../lib/validators/index.js';
test('Karachi date and next-day slots',()=>{
 assert.equal(datePKT(new Date('2026-12-29T20:00:00Z')),'2026-12-30');
 assert.equal(timeLabel(1500),'1:00 AM (next day)');
 assert.equal(absolutePKT('2026-12-29',1500),Date.parse('2026-12-29T20:00:00Z'));
 assert.equal(canComplete({status:'confirmed',date:'2026-12-29',endMin:1500},Date.parse('2026-12-29T19:59:59Z')),false);
});
test('whole PKR and half-hour range validation',()=>{
 assert.equal(wholePKR.safeParse(12.5).success,false);
 assert.equal(slotRange.safeParse({date:'2026-12-29',startMin:1380,endMin:1500}).success,true);
 assert.equal(slotRange.safeParse({date:'2026-02-30',startMin:1380,endMin:1500}).success,false);
});
test('API query URL and credentialed success/error contracts',async()=>{
 assert.match(apiUrl('/public/venues',{sportId:'a',page:1,search:'a b',empty:''}),/sportId=a.*page=1.*search=a\+b/);
 assert.throws(()=>apiUrl('//evil.example'));
 const original=globalThis.fetch;
 try {
  globalThis.fetch=async(_url,options)=>{assert.equal(options.credentials,'include');return new Response(JSON.stringify({success:true,data:[1],meta:{page:1,total:1}}),{status:200});};
  assert.deepEqual((await api('/public/sports')).data,[1]);
  globalThis.fetch=async()=>new Response(JSON.stringify({success:false,error:{code:'SLOT_TAKEN',message:'Slot taken'}}),{status:409});
  await assert.rejects(api('/public/bookings',{method:'POST',body:{}}),e=>e instanceof ApiError&&e.code==='SLOT_TAKEN'&&e.status===409);
 } finally {globalThis.fetch=original;}
});
