/** Shared, public-only configuration checks. A privileged key is rejected before disclosure. */
export type PublicAuthConfig = {provider:'local'} | {provider:'supabase';url:string;anonKey:string};
export function parseAuthConfig(values:Record<string,unknown>):PublicAuthConfig {
  if(values.SUPABASE_ENABLED!=='true')return {provider:'local'};
  const url=String(values.SUPABASE_URL||'').replace(/\/$/,'');
  const anonKey=String(values.SUPABASE_ANON_KEY||'');
  let publicKey=anonKey.startsWith('sb_publishable_');
  try {
    const part=anonKey.split('.')[1];
    if(part)publicKey=JSON.parse(atob(part.replace(/-/g,'+').replace(/_/g,'/'))).role==='anon';
  } catch { /* Unknown keys fail closed below. */ }
  const target=new URL(url||'https://invalid.local');
  const local=['localhost','127.0.0.1','[::1]'].includes(target.hostname);
  if(!url||!publicKey||target.username||target.password||target.search||target.hash||target.pathname!=='/'||(target.protocol!=='https:'&&!(local&&target.protocol==='http:')))
    throw new Error('A autenticação em nuvem ainda não foi configurada. Tente novamente mais tarde.');
  return {provider:'supabase',url,anonKey};
}
