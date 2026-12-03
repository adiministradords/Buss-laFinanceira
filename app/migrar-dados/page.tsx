'use client';
import {useEffect,useRef,useState} from 'react';
import {ZodError} from 'zod';
import Brand from '../brand';
import {AccessTitle} from '../access-layout';
import {getSupabase,cloudFetch} from '../../lib/supabase-client';
import {readLegacyForMigration} from '../../lib/local-auth';
import {readLegacyAvatar} from '../../lib/local-avatar';
import {cloudStateSchema} from '../../lib/cloud-state';

/** One account at a time. The old password is checked only inside this browser. */
export default function Migration(){const [email,setEmail]=useState(''),[error,setError]=useState(''),[success,setSuccess]=useState(''),[busy,setBusy]=useState(false);const lock=useRef(false);
useEffect(()=>{let active=true;getSupabase().then(client=>client.auth.getUser()).then(({data,error})=>{if(!active)return;if(error||!data.user){location.replace('/login');return}if(!data.user.email_confirmed_at)throw new Error('Confirme seu e-mail antes de importar.');setEmail(data.user.email||'')}).catch(error=>{if(active)setError(error.message)});return()=>{active=false}},[]);
async function submit(event:React.FormEvent<HTMLFormElement>){event.preventDefault();if(lock.current)return;lock.current=true;setBusy(true);setError('');const form=event.currentTarget;try{
  const fields=new FormData(form);if(fields.get('consent')!=='on')throw new Error('Confirme a importação dos seus registros.');
  const source=await readLegacyForMigration(email,String(fields.get('password')));form.reset();
  // Whitelist the financial schema. Local users, salts, hashes, sessions and recovery tokens are omitted.
  const state=cloudStateSchema.parse(source.state);
  const backup=URL.createObjectURL(new Blob([JSON.stringify({profile:state.profile,movements:state.movements,goals:state.goals,products:state.products,sales:state.sales,feedback:state.feedback},null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=backup;link.download='bussola-backup-antes-da-migracao.json';link.click();setTimeout(()=>URL.revokeObjectURL(backup),1000);
  const response=await cloudFetch('/api/supabase/import',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sourceLocalUserId:source.sourceLocalUserId,sourceEmail:source.sourceEmail,state})});
  const result=await response.json() as {error?:string;alreadyImported?:boolean};if(!response.ok)throw new Error(result.error||'Não foi possível importar.');
  let photoNote='';try{
    const existing=await cloudFetch('/api/supabase/avatar');
    if(existing.status===204){const photo=await readLegacyAvatar(source.sourceLocalUserId);if(photo){const upload=new FormData();upload.append('photo',photo,'avatar');const saved=await cloudFetch('/api/supabase/avatar',{method:'POST',body:upload});if(!saved.ok)throw new Error('PHOTO')}}
  }catch{photoNote=' A foto não pôde ser copiada. Você pode selecioná-la novamente em Configurações.'}
  setSuccess((result.alreadyImported?'Esses registros já estavam importados.':'Registros importados com sucesso.')+' Os dados locais foram preservados.'+photoNote);
}catch(error){setError(error instanceof ZodError?'Há registros locais inconsistentes. Os originais foram preservados; revise datas, valores e vendas vinculadas antes de importar.':error instanceof Error?error.message:'Não foi possível importar os dados.')}finally{lock.current=false;setBusy(false)}}
return <div className="auth-page"><header className="auth-header"><Brand href="/dashboard"/><a className="auth-about" href="/dashboard#settings">Voltar ao painel</a></header><main className="auth-main"><section className="auth-card"><AccessTitle>Leve seus registros com você.</AccessTitle><p className="auth-subtitle">Cadastre e confirme primeiro uma conta em nuvem com o mesmo e-mail do cadastro local. Você define uma nova senha no Supabase; a senha antiga não é transferida.</p>{error&&<p className="auth-error" role="alert">{error}</p>}{success?<><p className="auth-success" role="status">{success}</p><a className="button primary full" href="/dashboard">Abrir meu painel</a></>:<form className="auth-form" onSubmit={submit} aria-busy={busy}><div className="auth-field"><label htmlFor="migration-email">E-mail confirmado na nuvem</label><div className="auth-input-wrap"><input id="migration-email" value={email} readOnly type="email" autoComplete="email"/></div></div><div className="auth-field"><label htmlFor="migration-password">Senha do cadastro local antigo</label><div className="auth-input-wrap"><input required id="migration-password" name="password" type="password" maxLength={128} autoComplete="current-password"/></div></div><div className="auth-terms"><label><input required name="consent" type="checkbox"/><span>Quero baixar um backup e copiar meus registros locais para minha conta confirmada. A conta em nuvem precisa estar sem registros.</span></label></div><button className="button primary full auth-submit" disabled={!email||busy}>{busy?'Importando…':'Baixar backup e importar'}</button></form>}<p className="auth-hint">A cópia é feita uma única vez, sem substituir dados já existentes na nuvem. Faça isso no navegador onde o cadastro antigo foi criado. Senhas, hashes e links de recuperação não são enviados.</p></section></main></div>}
