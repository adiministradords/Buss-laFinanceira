import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const require=createRequire(await fs.realpath(new URL('../node_modules/wrangler/package.json',import.meta.url)));
const {Miniflare,Log,LogLevel}=require('miniflare');
const root=new URL('../dist/server/',import.meta.url).pathname,files=await fs.readdir(root,{recursive:true});
const a='82000000-0000-4000-8000-000000000001',b='82000000-0000-4000-8000-000000000002';
const users=new Map([['fixture-a',{id:a,email:'a@example.invalid',email_confirmed_at:'2026-01-01T00:00:00Z'}],['fixture-b',{id:b,email:'b@example.invalid',email_confirmed_at:'2026-01-01T00:00:00Z'}]]);
users.set('fixture-unconfirmed',{id:'82000000-0000-4000-8000-000000000003',email:'pending@example.invalid',email_confirmed_at:null});
const states=new Map(),photos=new Map();
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});
const apiKey='eyJhbGciOiJIUzI1NiJ9.'+Buffer.from(JSON.stringify({role:'anon'})).toString('base64url')+'.fixture';
// The Worker calls the real SDK; only the external Auth/PostgREST/Storage services are simulated.
const mf=new Miniflare({modules:['index.js',...files.filter(x=>x.endsWith('.js')&&x!=='index.js')].map(x=>({type:'ESModule',path:root+x})),modulesRoot:root,compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['BUCKET'],bindings:{SUPABASE_ENABLED:'true',SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_ANON_KEY:apiKey},log:new Log(LogLevel.ERROR),outboundService:async request=>{
  const url=new URL(request.url),token=request.headers.get('authorization')?.replace('Bearer ',''),user=users.get(token);
  if(url.pathname==='/auth/v1/user')return user?json(user):json({code:'bad_jwt',msg:'Invalid JWT'},401);
  if(!user)return json({message:'denied'},401);
  if(url.pathname==='/rest/v1/profiles')return json({name:'Fixture',email:user.email,plan:user.id===a?'plus':'gratuito'});
  if(url.pathname==='/rest/v1/bussola_state')return json(states.has(user.id)?[states.get(user.id)]:[]);
  if(url.pathname==='/rest/v1/rpc/save_bussola_state'){
    const body=await request.json(),current=states.get(user.id);
    if((current?.revision||0)!==body.p_expected_revision)return json({code:'40001',message:'STATE_CONFLICT'},409);
    const revision=(current?.revision||0)+1;states.set(user.id,{data:body.p_data,revision});return json(revision);
  }
  if(url.pathname.includes('/storage/v1/object/')){
    if(request.method==='DELETE'){const body=await request.json();for(const key of body.prefixes)photos.delete(key);return json([])}
    const path=decodeURIComponent(url.pathname).split('bussola-avatars/')[1];
    if(!path?.startsWith(user.id+'/'))return json({statusCode:'403',message:'denied'},403);
    if(request.method==='GET')return photos.has(path)?new Response(photos.get(path),{headers:{'content-type':'image/png'}}):json({statusCode:'404',message:'Object not found'},404);
    const form=await request.formData();const file=form.get('');assert(file);photos.set(path,await file.arrayBuffer());return json({Key:'bussola-avatars/'+path,Id:crypto.randomUUID()});
  }
  throw new Error('Unexpected simulated service path: '+url.pathname);
}});
const request=async(token,body,path='/api/supabase/data',origin='https://test.local')=>{
  const response=await mf.dispatchFetch('https://test.local'+path,{method:body?'POST':'GET',headers:{...(token?{authorization:'Bearer '+token}:{}),origin,'content-type':'application/json'},body:body?JSON.stringify(body):undefined});
  return {status:response.status,data:await response.json()};
};
const write=(data,action,value,extra={})=>request('fixture-a',{action,data:value,expectedUserId:a,expectedRevision:data.revision,...extra});
try{
  assert.equal((await request(null)).status,401);assert.equal((await request('expired-token')).status,401);assert.equal((await request('fixture-unconfirmed')).status,403);
  const config=await request(null,undefined,'/api/auth/config');assert.equal(config.data.provider,'supabase');assert.equal(config.data.anonKey,apiKey);
  let state=(await request('fixture-a')).data;assert.equal(state.revision,0);assert.equal(state.user.id,a);assert.equal(state.user.plan,'plus');assert.equal((await request('fixture-b')).data.user.plan,'gratuito');
  assert.equal((await write(state,'preferences',{mode:'detailed',education:'tecnico'})).status,200);
  state=(await request('fixture-a')).data;assert.equal(state.preferences.mode,'detailed');assert.equal(state.preferences.education,'tecnico');assert.equal((await request('fixture-b')).data.preferences.mode,'simple');
  const product={id:crypto.randomUUID(),name:'Fixture',kind:'product',unit:'unidade',price:6000,costs:[{label:'Material',amount:3000}],fixedCost:500,taxBps:500,feeBps:300,archived:false};
  assert.equal((await write(state,'product',product)).status,200);
  assert.equal((await write(state,'product',product)).status,409); // stale device
  state=(await request('fixture-a')).data;
  assert.equal((await write(state,'product',product,{expectedUserId:b})).status,409);
  assert.equal((await request('fixture-b')).data.products.length,0);
  const sale={id:crypto.randomUUID(),productId:product.id,quantity:2,unitPrice:6000,discountBps:1000,date:'2026-01-01',due:'2026-01-01',paidDate:'2026-01-01',status:'paid',payment:'Pix',notes:''};
  assert.equal((await write(state,'sale',sale)).status,200);state=(await request('fixture-a')).data;
  assert.equal(state.movements[0].amount,10800);assert.equal(state.sales.length,1);
  assert.equal((await write(state,'sale',sale)).status,200);state=(await request('fixture-a')).data;assert.equal(state.movements.length,1);
  assert.equal((await write(state,'movement',state.movements[0])).status,400);
  assert.equal((await write(state,'deleteMovement',undefined,{id:sale.id})).status,400);
  assert.equal((await request('fixture-a',{action:'product',data:product,expectedUserId:a,expectedRevision:state.revision},'/api/supabase/data','https://foreign.invalid')).status,403);
  const source={sourceLocalUserId:crypto.randomUUID(),sourceEmail:'b@example.invalid',state:{profile:null,movements:[],goals:[],products:[product],sales:[],feedback:[],imports:[]}};
  assert.equal((await request('fixture-a',source,'/api/supabase/import')).status,403);
  assert.equal((await request('fixture-b',{...source,password:'fixture-not-real'},'/api/supabase/import')).status,400);
  assert.equal((await request('fixture-b',source,'/api/supabase/import')).status,200);
  assert.equal((await request('fixture-b',source,'/api/supabase/import')).data.alreadyImported,true);
  assert.equal((await request('fixture-b',{...source,sourceLocalUserId:crypto.randomUUID()},'/api/supabase/import')).status,409);
  const png=await fs.readFile(new URL('../public/bussola.png',import.meta.url));
  const form=new FormData();form.append('photo',new Blob([png],{type:'image/png'}),'fixture.png');
  const uploadRequest=new Request('https://test.local/api/supabase/avatar',{method:'POST',headers:{authorization:'Bearer fixture-a',origin:'https://test.local'},body:form});
  const uploaded=await mf.dispatchFetch(uploadRequest.url,{method:'POST',headers:Object.fromEntries(uploadRequest.headers),body:await uploadRequest.arrayBuffer()});assert.equal(uploaded.status,200,await uploaded.text());
  assert.equal((await mf.dispatchFetch('https://test.local/api/supabase/avatar',{headers:{authorization:'Bearer fixture-a'}})).status,200);
  assert.equal((await mf.dispatchFetch('https://test.local/api/supabase/avatar',{headers:{authorization:'Bearer fixture-b'}})).status,204);
  const validState=structuredClone(states.get(a));states.set(a,{data:{movements:[{invalid:true}]},revision:validState.revision});assert.equal((await request('fixture-a')).status,500);assert.equal((await request('fixture-a',undefined,'/api/supabase/data?export=1')).data.movements[0].invalid,true);states.set(a,validState);
  state=(await request('fixture-a')).data;assert.equal((await write(state,'deleteAccount')).status,200);
  assert.equal((await request('fixture-a')).data.movements.length,0);assert.equal(photos.size,0);
  console.log('PASS: Worker + real SDK with simulated services: JWT rejection, account isolation, stale revision, linked receipts, origin checks, verified-email import, no overwrite, idempotency and private photos.');
}finally{await mf.dispose()}
