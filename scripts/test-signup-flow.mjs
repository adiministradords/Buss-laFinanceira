import assert from 'node:assert/strict';
import {registerCloud,finishEmailLink} from '../lib/supabase-auth.ts';
import {getSupabase} from '../lib/supabase-client.ts';
const uid=crypto.randomUUID(),jwt=p=>'eyJhbGciOiJIUzI1NiJ9.'+Buffer.from(JSON.stringify(p)).toString('base64url')+'.fixture';
const user={id:uid,email:'signup@example.invalid',email_confirmed_at:new Date().toISOString(),aud:'authenticated',role:'authenticated',created_at:new Date().toISOString(),app_metadata:{},user_metadata:{}};
const session=()=>({access_token:jwt({sub:uid,exp:Math.floor(Date.now()/1000)+3600,iat:Math.floor(Date.now()/1000),role:'authenticated'}),refresh_token:crypto.randomUUID(),expires_in:3600,token_type:'bearer',user});
let address=new URL('https://site.example/cadastro'),confirm=true,signupCalls=0,loginCalls=0,verifyCalls=0;
globalThis.location={get href(){return address.href},get origin(){return address.origin}};globalThis.history={replaceState(_a,_b,path){address=new URL(path,address.origin)}};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});
globalThis.fetch=async(input,init={})=>{if(input==='/api/auth/config')return json({provider:'supabase',url:'https://fixture.supabase.co',anonKey:jwt({role:'anon'})});const req=new Request(input,init),url=new URL(req.url);
 if(url.pathname==='/auth/v1/signup'){signupCalls++;assert.equal(url.searchParams.get('redirect_to'),'https://site.example/auth/callback');return json(confirm?user:session())}
 if(url.pathname==='/auth/v1/token'){loginCalls++;throw Error('Must not log in a second time')}
 if(url.pathname==='/auth/v1/verify'){verifyCalls++;const body=await req.json();assert.equal(body.type,'email');assert.equal(body.token_hash,'test-confirmation');return json(session())}
 if(url.pathname==='/auth/v1/user')return json(user);
 if(url.pathname==='/auth/v1/logout')return json({});
 throw Error(url.pathname);
};
const input={email:user.email,username:'Ficticio',password:'TestOnly123',confirmation:'TestOnly123',accepted:true};
assert.equal(await registerCloud(input),'confirmation-required');const client=await getSupabase();assert.equal((await client.auth.getSession()).data.session,null);
confirm=false;assert.equal(await registerCloud(input),'authenticated');assert.equal((await client.auth.getSession()).data.session.user.id,uid);assert.equal(loginCalls,0);
await client.auth.signOut();address=new URL('https://site.example/auth/callback?token_hash=test-confirmation&type=email');await Promise.all([finishEmailLink('email'),finishEmailLink('email')]);assert.equal(verifyCalls,1);assert.equal((await client.auth.getSession()).data.session.user.id,uid);assert.equal(address.search,'');assert.equal(signupCalls,2);
client.auth.stopAutoRefresh();console.log('PASS: signup session reused without extra login, confirmation required respected, email link creates session, single redemption and token removed from URL (real SDK / simulated service).');
