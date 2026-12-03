'use client';
import {getSupabase,hasRecoverySession,clearRecoverySession} from './supabase-client.ts';

export class FormAuthError extends Error {field:string;constructor(message:string,field='form'){super(message);this.field=field}}
export function validateCloudEmail(value:string){const email=value.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)throw new FormAuthError('Informe um e-mail válido.','email');return email}
export function validateCloudPassword(password:string,confirmation:string){if(password.length<8||password.length>128)throw new FormAuthError('Use uma senha de 8 a 128 caracteres.','password');if(password!==confirmation)throw new FormAuthError('As senhas precisam ser iguais.','confirmation')}
export const invalidRecovery='Este link é inválido, expirou ou já foi utilizado. Solicite um novo e-mail de recuperação.';

export async function requestPasswordRecovery(value:string){
  const email=validateCloudEmail(value);
  const client=await getSupabase();
  const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/redefinir-senha'});
  if(!error||error.code==='user_not_found'||error.code==='email_not_confirmed')return;
  if(error.status===429)throw new FormAuthError('Aguarde um pouco antes de pedir outro e-mail de recuperação.');
  throw new FormAuthError('Não foi possível enviar o e-mail de recuperação agora. Tente novamente em instantes.');
}

/** Map service codes to safe messages; do not show database details or confirm account existence. */
export function authErrorMessage(error:unknown){
  const code=(error as {code?:string})?.code;
  if(code==='invalid_credentials')return 'E-mail ou senha incorretos. Verifique seus dados.';
  if(code==='email_not_confirmed')return 'Confirme seu e-mail para entrar. Verifique também a pasta de spam.';
  if(['over_email_send_rate_limit','over_request_rate_limit','over_email_send_rate_limit','email_rate_limit_exceeded'].includes(code||''))return 'Aguarde alguns minutos antes de tentar novamente.';
  if(['otp_expired','flow_state_expired','flow_state_not_found','bad_code_verifier','validation_failed'].includes(code||''))return invalidRecovery;
  if(code==='weak_password')return 'Escolha uma senha mais forte, com pelo menos 8 caracteres.';
  if(code==='same_password')return 'Escolha uma senha diferente da anterior.';
  if(code==='reauthentication_needed')return 'Solicite um novo e-mail de recuperação para continuar.';
  return 'Não foi possível concluir. Confira os dados e a conexão e tente novamente.';
}

/** The SDK owns the session. Never sign in a second time or persist the submitted password. */
export async function registerCloud(input:{email:string;username:string;password:string;confirmation:string;accepted:boolean}){
  const email=validateCloudEmail(input.email),username=input.username.trim();
  validateCloudPassword(input.password,input.confirmation);
  if(!/^[a-zA-Z0-9_]{3,24}$/.test(username))throw new FormAuthError('Use de 3 a 24 letras, números ou sublinhados.','username');
  if(!input.accepted)throw new FormAuthError('Aceite os termos para continuar.','terms');
  const client=await getSupabase();
  const {data,error}=await client.auth.signUp({email,password:input.password,options:{data:{username,name:username},emailRedirectTo:location.origin+'/auth/callback'}});
  if(error)throw new FormAuthError(authErrorMessage(error));
  return data.session?'authenticated' as const:'confirmation-required' as const;
}

// One redemption per page, even with Strict Mode's repeated effects. A used token is never retried.
const emailLinks:Partial<Record<'email'|'recovery',Promise<void>>>={};
export function finishEmailLink(kind:'email'|'recovery'):Promise<void>{
  if(!emailLinks[kind])emailLinks[kind]=(async()=>{
    const address=new URL(location.href);const hash=new URLSearchParams(address.hash.slice(1));
    if(address.searchParams.has('error')||hash.has('error')){history.replaceState(null,'',address.pathname);throw new FormAuthError(invalidRecovery)}
    const client=await getSupabase();
    const initialization=await client.auth.initialize();
    if(initialization.error)throw new FormAuthError(invalidRecovery);
    const tokenHash=address.searchParams.get('token_hash');
    if(tokenHash){
      history.replaceState(null,'',address.pathname); // Keep mail tokens out of later referrers/history.
      if(address.searchParams.get('type')!==kind)throw new FormAuthError(invalidRecovery);
      const {error}=await client.auth.verifyOtp({token_hash:tokenHash,type:kind});
      if(error)throw new FormAuthError(invalidRecovery);
    }
    const {data,error}=await client.auth.getUser();
    if(error||!data.user||!data.user.email_confirmed_at)throw new FormAuthError(invalidRecovery);
    if(kind==='recovery'&&!hasRecoverySession(data.user.id))throw new FormAuthError(invalidRecovery);
    history.replaceState(null,'',address.pathname);
  })();
  return emailLinks[kind]!;
}
export async function updateRecoveredPassword(password:string,confirmation:string){
  validateCloudPassword(password,confirmation);
  const client=await getSupabase();const {data,error}=await client.auth.getUser();
  if(error||!data.user||!hasRecoverySession(data.user.id))throw new FormAuthError(invalidRecovery);
  const result=await client.auth.updateUser({password});
  if(result.error)throw new FormAuthError(authErrorMessage(result.error),'password');
  clearRecoverySession();
  // Revoke refresh sessions globally after recovery; access JWTs expire according to project settings.
  const logout=await client.auth.signOut({scope:'global'});
  if(logout.error)return 'Sua senha foi salva. Algumas sessões podem continuar abertas. Revise seus acessos ao entrar novamente.';
  return 'Entre novamente com sua nova senha.';
}
