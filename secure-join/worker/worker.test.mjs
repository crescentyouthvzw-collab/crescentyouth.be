import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizePhone,validate,reviewLane,captchaAccepted} from './policy.mjs';
import {handle} from './worker.mjs';
const origin='https://staging.example.invalid', path='/api/whatsapp-join';
const payload={name:'Test User',phone:'+32470000000',city:'Brugge',group:'sisters',rules:true,token:'synthetic'};
test('normalizes international formats',()=>{assert.equal(normalizePhone('0032 470 00 00 00'),payload.phone);assert.equal(normalizePhone('+32 (470) 00-00-00'),payload.phone);});
test('rejects malformed numbers',()=>{for(const n of ['0470000000','+00','+32abc','+1234567890123456',null,123])assert.equal(normalizePhone(n),null);});
test('all neighboring countries use standard lane',()=>{for(const [p,c] of [['+32470000000','BE'],['+31600000000','NL'],['+33600000000','FR'],['+4915000000000','DE'],['+352621000000','LU']])assert.equal(reviewLane(p,c),'standard');});
test('foreign or mismatched country requires manual review',()=>{for(const [p,c] of [['+923000000000','BE'],['+967700000000','YE'],[payload.phone,'XX'],[payload.phone,'US']])assert.equal(reviewLane(p,c),'manual');});
test('rejects invalid group, rules, token, extra fields and control characters',()=>{for(const v of [{group:'admin'},{rules:false},{token:''},{extra:1},{city:'a\nb'},{name:'x'.repeat(61)}])assert.equal(validate({...payload,...v}),null);assert.ok(validate(payload));});
test('CAPTCHA requires exact hostname and action',()=>{const v={success:true,hostname:'staging.example.invalid',action:'whatsapp_join'};assert.equal(captchaAccepted(v,v.hostname),true);for(const x of [{success:false},{hostname:'other.invalid'},{action:'other'}])assert.equal(captchaAccepted({...v,...x},v.hostname),false);});
function fixtures({captcha=true,ipLimit=true,phoneLimit=true,changes=1,enabled=true,dbError=false}={}){
 let writes=0, args;
 const env={JOIN_ENABLED:String(enabled),ALLOWED_ORIGIN:origin,TURNSTILE_SITE_KEY:'test-site',TURNSTILE_SECRET:'test-only',RATE_KEY_SECRET:'x'.repeat(32),IP_LIMIT:{limit:async()=>({success:ipLimit})},PHONE_LIMIT:{limit:async()=>({success:phoneLimit})},DB:{prepare:()=>({bind:(...v)=>{args=v;return {run:async()=>{writes++;if(dbError)throw Error();return {success:true,meta:{changes}};}};}})}};
 const verify=async()=>new Response(JSON.stringify({success:captcha,hostname:'staging.example.invalid',action:'whatsapp_join'}));
 return {env,verify,writes:()=>writes,args:()=>args};
}
function request(body=payload,options={}){
 const req=new Request(origin+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1',...options.headers},body:JSON.stringify(body)});
 Object.defineProperty(req,'cf',{value:{country:options.country||'BE'}});return req;
}
test('disabled environment fails closed',async()=>{const f=fixtures({enabled:false});assert.equal((await handle(request(),f.env,f.verify)).status,503);assert.equal(f.writes(),0);});
test('wrong origin rejected',async()=>{const f=fixtures();assert.equal((await handle(request(payload,{headers:{Origin:'https://other.invalid'}}),f.env,f.verify)).status,403);assert.equal(f.writes(),0);});
test('invalid captcha does not write',async()=>{const f=fixtures({captcha:false});assert.equal((await handle(request(),f.env,f.verify)).status,403);assert.equal(f.writes(),0);});
test('IP and phone throttles prevent writes',async()=>{for(const options of [{ipLimit:false},{phoneLimit:false}]){const f=fixtures(options);assert.equal((await handle(request(),f.env,f.verify)).status,429);assert.equal(f.writes(),0);}});
test('valid submission returns reference only',async()=>{const f=fixtures();const res=await handle(request(),f.env,f.verify);assert.equal(res.status,201);const data=await res.json();assert.deepEqual(Object.keys(data),['reference']);assert.match(data.reference,/^[0-9a-f-]{36}$/);assert.equal(f.args()[6],'standard');});
test('foreign number queued for manual review',async()=>{const f=fixtures();assert.equal((await handle(request({...payload,phone:'+923000000000'}),f.env,f.verify)).status,201);assert.equal(f.args()[6],'manual');});
test('duplicate and storage failure handled',async()=>{for(const [opts,status] of [[{changes:0},409],[{dbError:true},503]]){const f=fixtures(opts);assert.equal((await handle(request(),f.env,f.verify)).status,status);}});
test('oversize and invalid payload rejected',async()=>{const f=fixtures();for(const body of [{...payload,name:'x'.repeat(9000)},{...payload,rules:false}])assert.equal((await handle(request(body),f.env,f.verify)).status,400);assert.equal(f.writes(),0);});
