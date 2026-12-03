import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {parseAuthConfig} from '../lib/auth-config.ts';
import {getSupabase,hasRecoverySession} from '../lib/supabase-client.ts';
import {finishEmailLink,requestPasswordRecovery,updateRecoveredPassword,validateCloudPassword} from '../lib/supabase-auth.ts';

// Auth service simulation only: no real project, users, mail or credentials are used.
const url='https://fixture.supabase.co',uid=crypto.randomUUID();
const jwt=(payload)=>'eyJhbGciOiJIUzI1NiJ9.'+Buffer.from(JSON.stringify(payload)).toString('base64url')+'.fixture';
const anonKey=jwt({role:'anon'});
assert.deepEqual(parseAuthConfig({}),{provider:'local'});
assert.throws(()=>parseAuthConfig({SUPABASE_ENABLED:'true',SUPABASE_URL:url,SUPABASE_ANON_KEY:jwt({role:'service_role'})}));
assert.throws(()=>parseAuthConfig({SUPABASE_ENABLED:'true',SUPABASE_URL:url,SUPABASE_ANON_KEY:'sb_secret_fixture'}));
assert.throws(()=>parseAuthConfig({SUPABASE_ENABLED:'true',SUPABASE_URL:'http://remote.example',SUPABASE_ANON_KEY:anonKey}));
assert.throws(()=>validateCloudPassword('short','short'));assert.throws(()=>validateCloudPassword('Valid123456','Different123'));
const memory=()=>{const values=new Map();return {getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k),values}};
globalThis.sessionStorage=memory();
let address=new URL('https://site.example/redefinir-senha');
globalThis.location={get href(){return address.href},get origin(){return address.origin},replace(path){address=new URL(path,address.origin)}};
globalThis.history={replaceState(_state,_title,path){address=new URL(path,address.origin)}};
const user={id:uid,aud:'authenticated',role:'authenticated',email:'fixture@example.invalid',email_confirmed_at:new Date().toISOString(),created_at:new Date().toISOString(),app_metadata:{provider:'email'},user_metadata:{username:'Ficticio'}};
const digest=value=>createHash('sha256').update(value).digest('hex');
let storedDigest='',exists=false,verifyCalls=0,recoveryRedirect='';
let linkChallenge='',linkCode='';
const tokens=new Map(),refreshes=new Map(),recoveries=new Set();
let limitNextRequest=false;
const response=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','X-Supabase-Api-Version':'2024-01-01'}});
function session(){const token=jwt({sub:uid,aud:'authenticated',role:'authenticated',iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600,jti:crypto.randomUUID()});const refresh=crypto.randomUUID();tokens.set(token,user);refreshes.set(refresh,user);return {access_token:token,refresh_token:refresh,expires_in:3600,token_type:'bearer',user}}
const originalFetch=globalThis.fetch;
globalThis.fetch=async(input,options={})=>{
  const raw=typeof input==='string'?input:input.url;
  if(raw==='/api/auth/config')return response({provider:'supabase',url,anonKey});
  const request=new Request(input,options),target=new URL(request.url);const body=request.method==='GET'?{}:JSON.parse(await request.text()||'{}');
  if(target.pathname==='/auth/v1/signup'){exists=true;storedDigest=digest(body.password);assert.equal(body.options,undefined);assert.equal(body.data.username,'Ficticio');return response(user)}
  if(target.pathname==='/auth/v1/token'){
    if(target.searchParams.get('grant_type')==='pkce'){
      const challenge=createHash('sha256').update(body.code_verifier).digest('base64url');
      if(!linkCode || body.auth_code!==linkCode || challenge!==linkChallenge)return response({code:'bad_code_verifier',msg:'Invalid link'},400);
      linkCode='';recoveries.clear();
      return response(session());
    }
    if(target.searchParams.get('grant_type')==='refresh_token'){if(!refreshes.has(body.refresh_token))return response({code:'refresh_token_not_found',msg:'Invalid'},400);refreshes.delete(body.refresh_token);return response(session())}
    return exists&&body.email===user.email&&digest(body.password)===storedDigest?response(session()):response({code:'invalid_credentials',msg:'Invalid credentials'},400);
  }
  const token=request.headers.get('authorization')?.replace('Bearer ','');
  if(target.pathname==='/auth/v1/user'){
    if(!tokens.has(token))return response({code:'bad_jwt',msg:'Invalid JWT'},401);
    if(request.method==='PUT'){
      assert.deepEqual(Object.keys(body).filter(key=>!key.startsWith('code_challenge')),['password']);
      storedDigest=digest(body.password);
      return response(user);
    }return response(user);
  }
  if(target.pathname==='/auth/v1/recover'){
    if(limitNextRequest){limitNextRequest=false;return response({code:'over_email_send_rate_limit',msg:'Rate limit'},429)}
    recoveryRedirect=target.searchParams.get('redirect_to');
    if(body.email===user.email){
      assert.equal(body.code_challenge_method,'s256');
      linkCode=crypto.randomUUID();linkChallenge=body.code_challenge;
      recoveries.add('single-use-fixture');
    }
    return response({});
  }
  if(target.pathname==='/auth/v1/verify'){
    verifyCalls++;
    const matchesHash=body.token_hash&&recoveries.has(body.token_hash);
    if(body.type!=='recovery'||!matchesHash)return response({code:'otp_expired',msg:'Expired'},403);
    linkCode='';recoveries.clear();
    return response(session());
  }
  if(target.pathname==='/auth/v1/logout'){if(target.searchParams.get('scope')==='global'){tokens.clear();refreshes.clear()}else tokens.delete(token);return response({})}
  throw new Error('Unexpected mock route: '+target.pathname);
};
const clients=[];
try {
  const storageA=memory(),storageB=memory();
  const make=storage=>{const client=createClient(url,anonKey,{global:{fetch:globalThis.fetch},auth:{storage,persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});clients.push(client);return client};
  const a=make(storageA),b=make(storageB);const oldPassword='FixtureOld12345',newPassword='FixtureNew67890';
  assert.equal((await a.auth.signUp({email:user.email,password:oldPassword,options:{data:{username:'Ficticio'}}})).error,null);
  assert.equal((await a.auth.signInWithPassword({email:user.email,password:oldPassword})).error,null);
  assert.equal((await b.auth.signInWithPassword({email:user.email,password:oldPassword})).data.user.id,uid);
  const reloaded=make(storageB);assert.equal((await reloaded.auth.getSession()).data.session.user.id,uid);
  assert.equal((await reloaded.auth.refreshSession()).error,null);
  assert(!JSON.stringify([...storageA.values]).includes(oldPassword));
  const cloud=await getSupabase();clients.push(cloud);
  await cloud.auth.signInWithPassword({email:user.email,password:oldPassword});
  assert.equal(hasRecoverySession(uid),false);
  await assert.rejects(updateRecoveredPassword(newPassword,newPassword),/link é inválido/);
  const normalPage=await import('../lib/supabase-auth.ts?ordinary-session');
  await assert.rejects(normalPage.finishEmailLink('recovery'),/link é inválido/);
  assert.equal(storedDigest,digest(oldPassword));
  assert.equal((await cloud.auth.resetPasswordForEmail(user.email,{redirectTo:'https://site.example/redefinir-senha'})).error,null);
  assert.equal(recoveryRedirect,'https://site.example/redefinir-senha');
  // Missing and existing addresses have the same public response.
  assert.equal((await cloud.auth.resetPasswordForEmail('unknown@example.invalid',{redirectTo:'https://site.example/redefinir-senha'})).error,null);
  address=new URL('https://site.example/redefinir-senha?token_hash=single-use-fixture&type=recovery');
  await Promise.all([finishEmailLink('recovery'),finishEmailLink('recovery')]);
  assert.equal(verifyCalls,1);assert.equal(address.search,'');assert.equal(hasRecoverySession(uid),true);
  await updateRecoveredPassword(newPassword,newPassword);assert.equal(hasRecoverySession(uid),false);
  assert((await b.auth.signInWithPassword({email:user.email,password:oldPassword})).error);
  assert.equal((await b.auth.signInWithPassword({email:user.email,password:newPassword})).error,null);
  address=new URL('https://site.example/redefinir-senha?token_hash=single-use-fixture&type=recovery');
  const fresh=await import('../lib/supabase-auth.ts?consumed');
  await assert.rejects(fresh.finishEmailLink('recovery'),/link é inválido/);
  await requestPasswordRecovery('unknown@example.invalid');
  await requestPasswordRecovery(user.email.toUpperCase());
  assert.equal(recoveryRedirect,'https://site.example/redefinir-senha');
  limitNextRequest=true;
  await assert.rejects(requestPasswordRecovery(user.email),/Aguarde/);
  // The default email link returns an authorization code; the SDK exchanges it with the saved verifier.
  await requestPasswordRecovery(user.email);
  const callback=new URL(recoveryRedirect);
  callback.searchParams.set('code',linkCode);
  address=callback;
  assert.equal((await cloud.auth.exchangeCodeForSession(callback.searchParams.get('code'))).error,null);
  const linkPage=await import('../lib/supabase-auth.ts?pkce-callback');
  await linkPage.finishEmailLink('recovery');
  const afterLinkPassword='UpdatedByEmailLink123';
  await updateRecoveredPassword(afterLinkPassword,afterLinkPassword);
  await assert.rejects(updateRecoveredPassword(oldPassword,oldPassword),/link é inválido/);
  assert((await b.auth.signInWithPassword({email:user.email,password:newPassword})).error);
  const signedIn=await b.auth.signInWithPassword({email:user.email,password:afterLinkPassword});
  assert.equal(signedIn.data.user?.email,user.email);
  await b.auth.signOut({scope:'local'});assert.equal((await b.auth.getSession()).data.session,null);
  console.log('PASS: real SDK with simulated Auth: signup, login, ordinary session blocked from reset, PKCE and token-hash recovery links, resend, rate limit, single use, password update and session cleanup.');
} finally {for(const client of clients)await client.auth.stopAutoRefresh();globalThis.fetch=originalFetch}
