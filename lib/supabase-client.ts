'use client';
import {createClient} from '@supabase/supabase-js';
import type {SupabaseClient,Session} from '@supabase/supabase-js';
import type {PublicAuthConfig} from './auth-config';

// One browser client: the SDK persists and refreshes tokens, never passwords or user lists.
let configuration:Promise<PublicAuthConfig>|undefined;
let singleton:Promise<SupabaseClient>|undefined;
let recoverySession:Session|null=null;
const recoveryMarker='bussola.auth.recovery.v1';
export function getAuthConfig():Promise<PublicAuthConfig> {
  if(!configuration)configuration=fetch('/api/auth/config',{cache:'no-store'}).then(async response=>{
    const value=await response.json() as PublicAuthConfig & {error?:string};
    if(!response.ok)throw new Error(value.error||'Não foi possível verificar o acesso.');
    return value as PublicAuthConfig;
  }).catch(error=>{configuration=undefined;throw error});
  return configuration;
}
export function getSupabase():Promise<SupabaseClient> {
  if(!singleton)singleton=getAuthConfig().then(config=>{
    if(config.provider!=='supabase')throw new Error('A integração com Supabase aguarda ativação.');
    const client=createClient(config.url,config.anonKey,{
      auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'},
    });
    // Keep this callback synchronous; awaiting another auth method here can deadlock the SDK.
    client.auth.onAuthStateChange((event,session)=>{
      if(event==='PASSWORD_RECOVERY'){
        recoverySession=session;
        try{sessionStorage.setItem(recoveryMarker,JSON.stringify({userId:session?.user.id,expires:Date.now()+15*60*1000}))}catch{/* In-memory flow still works without sessionStorage. */}
      }
      if(event==='SIGNED_OUT')clearRecoverySession();
    });
    return client;
  }).catch(error=>{singleton=undefined;throw error});
  return singleton;
}
// This marker restores only the form after a reload. Supabase still verifies the session/password update.
export function hasRecoverySession(userId:string){if(recoverySession?.user.id===userId)return true;try{const marker=JSON.parse(sessionStorage.getItem(recoveryMarker)||'null');return marker?.userId===userId&&marker.expires>Date.now()}catch{return false}}
export function clearRecoverySession(){recoverySession=null;try{sessionStorage.removeItem(recoveryMarker)}catch{}}
export async function cloudFetch(path:string,init:RequestInit={}) {
  const client=await getSupabase();
  // getSession is only used to retrieve the bearer token; the API verifies it with getUser.
  const {data,error}=await client.auth.getSession();
  if(error||!data.session)throw new Error('Sua sessão terminou. Entre novamente.');
  const headers=new Headers(init.headers);headers.set('Authorization','Bearer '+data.session.access_token);
  const response=await fetch(path,{...init,headers,cache:'no-store'});if(response.status===401)location.replace('/login');return response;
}
export async function cloudData(action?:string,data?:unknown,extra:Record<string,unknown>={}) {
  const response=await cloudFetch('/api/supabase/data',action?{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,data,...extra}),
  }:{});
  const result=await response.json() as Record<string,unknown> & {error?:string};
  if(!response.ok)throw new Error(result.error||'Não foi possível acessar os dados na nuvem.');
  return result;
}
export async function signOutCloud(){const client=await getSupabase();const {error}=await client.auth.signOut({scope:'local'});if(error)throw new Error('Não foi possível sair. Tente novamente.');location.replace('/login')}

export async function cloudExport(){const response=await cloudFetch('/api/supabase/data?export=1');if(!response.ok)throw new Error('Não foi possível exportar seus registros.');return response.json()}
