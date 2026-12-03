import {env} from 'cloudflare:workers';
import {createClient} from '@supabase/supabase-js';
import {parseAuthConfig} from './auth-config';

export const privateHeaders={'Cache-Control':'private, no-store','Vary':'Authorization'};
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:privateHeaders});
export function serverAuthConfig(){return parseAuthConfig(env as unknown as Record<string,unknown>)}
export class CloudHttpError extends Error {status:number;constructor(message:string,status=400){super(message);this.status=status}}
/** Per-request client: the caller's JWT is always subject to Postgres and Storage RLS. */
export async function cloudIdentity(request:Request,mutation=false) {
  if(mutation&&request.headers.get('origin')!==new URL(request.url).origin)throw new CloudHttpError('Origem inválida.',403);
  const config=serverAuthConfig();
  if(config.provider!=='supabase')throw new CloudHttpError('A integração com Supabase aguarda ativação.',503);
  const match=request.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9._~-]+)$/);
  if(!match)throw new CloudHttpError('Entre novamente para acessar seus dados.',401);
  const token=match[1];
  const client=createClient(config.url,config.anonKey,{
    global:{headers:{Authorization:'Bearer '+token}},
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
  });
  // Never trust decoded JWTs, localStorage, or user_metadata as authorization.
  const {data,error}=await client.auth.getUser(token);
  if(error||!data.user)throw new CloudHttpError('Sua sessão terminou. Entre novamente.',401);
  if(!data.user.email_confirmed_at)throw new CloudHttpError('Confirme seu e-mail antes de acessar o painel.',403);
  return {client,user:data.user};
}
export function cloudError(error:unknown){
  if(error instanceof CloudHttpError)return json({error:error.message},error.status);
  if(error instanceof Error&&error.message==='BODY_LIMIT')return json({error:'Dados muito grandes.'},413);
  return json({error:'Não foi possível concluir a operação. Verifique a conexão e tente novamente.'},500);
}
