import {validate,reviewLane,captchaAccepted} from './policy.mjs';
const path='/api/whatsapp-join';
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers});
const fail=(status,code)=>reply(status,{code});
async function readJson(req){
  if(!req.body)throw Error('body');
  const reader=req.body.getReader(), chunks=[];let size=0;
  try {while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192){await reader.cancel();throw Error('size');}chunks.push(value);}}
  finally {reader.releaseLock();}
  const all=new Uint8Array(size);let offset=0;
  for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.length;}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(all));
}
async function keyFor(secret,value){
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
}
export async function handle(req,env,verifyFetch=fetch){
  const url=new URL(req.url);
  if(![path,path+'/config'].includes(url.pathname))return fail(404,'invalid');
  if(env.JOIN_ENABLED!=='true'||url.origin!==env.ALLOWED_ORIGIN||!env.TURNSTILE_SITE_KEY||!env.TURNSTILE_SECRET||!env.DB||!env.IP_LIMIT||!env.PHONE_LIMIT||!(env.RATE_KEY_SECRET?.length>=32))return fail(503,'unavailable');
  if(url.pathname===path+'/config')return req.method==='GET'?reply(200,{siteKey:env.TURNSTILE_SITE_KEY}):fail(405,'invalid');
  if(req.method!=='POST')return fail(405,'invalid');
  if(req.headers.get('Origin')!==env.ALLOWED_ORIGIN)return fail(403,'invalid');
  if(req.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return fail(415,'invalid');
  try{
    const ip=req.headers.get('CF-Connecting-IP');
    if(!ip)return fail(503,'unavailable');
    if(!(await env.IP_LIMIT.limit({key:await keyFor(env.RATE_KEY_SECRET,'ip:'+ip)})).success)return fail(429,'limited');
    let body;try{body=await readJson(req);}catch{return fail(400,'invalid');}
    const data=validate(body);if(!data)return fail(400,'invalid');
    const verify=await verifyFetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:data.token,remoteip:ip}),signal:AbortSignal.timeout(8000)});
    if(!verify.ok)return fail(503,'unavailable');
    if(!captchaAccepted(await verify.json(),url.hostname))return fail(403,'captcha');
    if(!(await env.PHONE_LIMIT.limit({key:await keyFor(env.RATE_KEY_SECRET,'phone:'+data.phone)})).success)return fail(429,'limited');
    const country=/^[A-Z]{2}$/.test(req.cf?.country||'')?req.cf.country:'XX';
    const reference=crypto.randomUUID();
    const result=await env.DB.prepare("INSERT INTO applications (reference,name,phone,city,group_name,ip_country,review_lane,created_at,status) VALUES (?,?,?,?,?,?,?,unixepoch(),'pending') ON CONFLICT DO NOTHING").bind(reference,data.name,data.phone,data.city,data.group,country,reviewLane(data.phone,country)).run();
    if(result.success!==true)return fail(503,'unavailable');
    if(result.meta?.changes===0)return fail(409,'duplicate');
    if(result.meta?.changes!==1)return fail(503,'unavailable');
    return reply(201,{reference});
  }catch{return fail(503,'unavailable');}
}
export default {fetch:(req,env)=>handle(req,env),scheduled:async (_event,env)=>{await env.DB.prepare('DELETE FROM applications WHERE created_at < unixepoch()-2592000').run();}};
