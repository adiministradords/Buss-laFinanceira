'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { AccessTitle } from './access-layout';
import { getSupabase } from '../lib/supabase-client';
import { FormAuthError, authErrorMessage, finishEmailLink, invalidRecovery, registerCloud, requestPasswordRecovery, updateRecoveredPassword, validateCloudEmail } from '../lib/supabase-auth';

type Mode = 'login' | 'signup' | 'recovery' | 'reset';
const copy = {
  login: {title:'Bem-vindo de volta!', subtitle:'Acesse sua conta para cuidar do seu negócio.', button:'Entrar'},
  signup: {title:'Crie sua conta', subtitle:'Crie sua conta gratuitamente e comece a organizar as finanças do seu negócio.', button:'Criar minha conta'},
  reset: {title:'Crie uma nova senha', subtitle:'Escolha uma senha para voltar a acessar sua conta.', button:'Salvar nova senha'},
};

function formErrors(error: unknown): Record<string,string> {
  return error instanceof FormAuthError ? { [error.field]: error.message } : { form: authErrorMessage(error) };
}

export default function SupabaseAuthScreen({mode}: {mode: Mode}) {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [success, setSuccess] = useState('');
  const [valid, setValid] = useState<boolean | null>(null);
  const [checked, setChecked] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        if (mode === 'reset') {
          await finishEmailLink('recovery');
          if (active) setValid(true);
        } else if (mode === 'login') {
          const client = await getSupabase();
          const {data} = await client.auth.getUser();
          if (data.user && active) location.replace('/dashboard');
        }
      } catch (error) {
        if (active && mode === 'reset') setValid(false);
        else if (active) setErrors(formErrors(error));
      } finally {
        if (active) setChecked(true);
      }
    }
    void initialize();
    return () => { active = false; };
  }, [mode]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setErrors({});
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') || '');
    try {
      if (mode === 'login') {
        const client = await getSupabase();
        const {error} = await client.auth.signInWithPassword({email:validateCloudEmail(String(form.get('email'))), password});
        if (error) throw new FormAuthError(authErrorMessage(error));
        location.assign('/dashboard');
      } else if (mode === 'signup') {
        const result = await registerCloud({email:String(form.get('email')), username:String(form.get('username')), password, confirmation:String(form.get('confirmation')), accepted:form.get('terms')==='on'});
        if (result === 'authenticated') location.replace('/dashboard');
        else setSuccess('Confira seu e-mail para continuar. Se o cadastro puder ser concluído, enviaremos um link de confirmação.');
      } else if (mode === 'reset' && valid) {
        setSuccess(await updateRecoveredPassword(password, String(form.get('confirmation'))));
      }
    } catch (error) {
      setErrors(formErrors(error));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <>
    {mode === 'recovery' ? <RecoverySteps/> : <>
      <AccessTitle>{success ? (mode === 'signup' ? 'Tudo pronto para começar!' : 'Senha atualizada!') : copy[mode].title}</AccessTitle>
      <p className="auth-subtitle">{success || copy[mode].subtitle}</p>
      {errors.form && <div className="auth-error" role="alert">{errors.form}</div>}
      {!checked ? <p role="status">Validando seu acesso…</p> :
        success ? <div className="auth-success" role="status"><CheckCircle2 size={37}/>
          {mode === 'signup' && <p>Abra o link de confirmação para entrar diretamente no painel, sem digitar sua senha novamente. Confira também a pasta de spam.</p>}
        </div> :
        mode === 'reset' && !valid ? <div className="auth-invalid">
          <p role="alert">{invalidRecovery}</p><a className="button primary full" href="/recuperar-senha">Solicitar novo e-mail</a>
        </div> :
        <form key={mode} onSubmit={submit} className="auth-form" aria-busy={busy}>
          {mode === 'signup' && <InputField name="username" label="Nome de usuário" placeholder="Escolha seu nome de usuário" icon={UserRound} error={errors.username} autoComplete="username" minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]{3,24}" hint="De 3 a 24 letras, números ou sublinhados."/>}
          {mode !== 'reset' && <InputField name="email" label="E-mail" placeholder={mode==='signup'?'Digite seu melhor e-mail':'Digite seu e-mail'} icon={Mail} type="email" autoComplete="email" maxLength={254} error={errors.email}/>}
          <PasswordField name="password" label={mode==='reset'?'Nova senha':'Senha'} placeholder={mode==='login'?'Digite sua senha':mode==='reset'?'Crie sua nova senha':'Crie uma senha'} autoComplete={mode==='login'?'current-password':'new-password'} error={errors.password} minLength={mode==='login'?undefined:8} hint={mode==='login'?undefined:'Pelo menos 8 caracteres. Escolha uma senha forte e exclusiva.'}/>
          {mode !== 'login' && <PasswordField name="confirmation" label={mode==='reset'?'Confirmar nova senha':'Confirmar senha'} placeholder="Confirme sua senha" autoComplete="new-password" error={errors.confirmation} minLength={8}/>}
          {mode === 'login' && <a className="auth-forgot" href="/recuperar-senha">Esqueceu sua senha?</a>}
          {mode === 'signup' && <div className="auth-terms"><label><input type="checkbox" name="terms" required/><span>Li e concordo com os <a href="/termos-e-privacidade#termos" target="_blank" rel="noreferrer">Termos de Uso</a> e a <a href="/termos-e-privacidade#privacidade" target="_blank" rel="noreferrer">Política de Privacidade</a>.</span></label>{errors.terms&&<p className="auth-field-error" role="alert">{errors.terms}</p>}</div>}
          <button disabled={busy} className="button primary full auth-submit" type="submit">{busy ? <><LoaderCircle size={18} className="auth-spinner"/> {mode==='login'?'Entrando…':'Aguarde…'}</> : copy[mode].button}</button>
        </form>}
    </>}
  </>;
}

function RecoverySteps() {
  const [step, setStep] = useState<'email' | 'sent'>('email');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [notice, setNotice] = useState('');
  const [cooldown, setCooldown] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setTimeout(() => setCooldown(false), 60000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value');
    if (action === 'resend' && cooldown) return;
    lock.current = true;
    setErrors({});
    setNotice('');
    setBusy(true);
    try {
      if (step === 'email') {
        const address = validateCloudEmail(email);
        await requestPasswordRecovery(address);
        setCooldown(true);
        setStep('sent');
        setEmail(address);
      } else if (action === 'resend') {
        await requestPasswordRecovery(email);
        setCooldown(true);
        setNotice('Se houver uma conta para esse endereço, você receberá um novo e-mail. Use a mensagem mais recente.');
      }
    } catch (error) {
      setErrors(formErrors(error));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function changeEmail() {
    setStep('email');
    setErrors({});
    setNotice('');
    setCooldown(false);
  }

  return <>
    <AccessTitle live="polite">{{email:'Esqueceu sua senha?',sent:'Confira seu e-mail'}[step]}</AccessTitle>
    <p className="auth-subtitle recovery-description">
      {step === 'email' && 'Informe o e-mail do cadastro para receber o link de redefinição da senha.'}
      {step === 'sent' && <>Se houver uma conta para <strong>{email}</strong>, você receberá uma mensagem. Abra o link no mesmo navegador em que fez o pedido para criar sua nova senha. Confira também a pasta de spam.</>}
    </p>
    {errors.form && <p className="auth-error" role="alert">{errors.form}</p>}
    <form key={step} className="auth-form recovery-form" onSubmit={submit} aria-busy={busy}>
      {step === 'email' && <InputField name="email" label="E-mail cadastrado" icon={Mail} type="email"
        placeholder="Digite seu e-mail" autoComplete="email" maxLength={254} value={email}
        onChange={event => setEmail(event.currentTarget.value)} error={errors.email}/>}
      {notice && <p className="recovery-status" role="status">{notice}</p>}
      {step === 'email' && <button type="submit" className="button primary full auth-submit" disabled={busy}>
        {busy ? <><LoaderCircle size={18} className="auth-spinner"/> Aguarde…</> : 'Enviar e-mail de recuperação'}
      </button>}
      {step === 'sent' && <div className="recovery-actions">
        <button type="submit" value="resend" formNoValidate disabled={busy || cooldown}>{cooldown ? 'Aguarde para reenviar' : 'Reenviar e-mail'}</button>
        <button type="button" onClick={changeEmail} disabled={busy}>Usar outro e-mail</button>
      </div>}
    </form>
  </>;
}

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  error?: string;
  hint?: string;
};
function InputField({name,label,icon:Icon,error,hint,...props}: FieldProps & {icon: typeof Mail}) {
  return <div className="auth-field"><label htmlFor={name}>{label}</label>
    <div className={'auth-input-wrap '+(error?'has-error':'')}><Icon size={18}/><input id={name} name={name} required aria-invalid={!!error} aria-describedby={error?name+'-error':hint?name+'-hint':undefined} {...props}/></div>
    {hint&&<p id={name+'-hint'} className="auth-hint">{hint}</p>}{error&&<p id={name+'-error'} className="auth-field-error" role="alert">{error}</p>}
  </div>;
}
function PasswordField({name,label,error,hint,...props}: FieldProps) {
  const [show,setShow] = useState(false);
  return <div className="auth-field"><label htmlFor={name}>{label}</label>
    <div className={'auth-input-wrap '+(error?'has-error':'')}><LockKeyhole size={18}/><input id={name} name={name} required type={show?'text':'password'} maxLength={128} aria-invalid={!!error} aria-describedby={error?name+'-error':hint?name+'-hint':undefined} {...props}/>
      <button type="button" aria-label={(show?'Ocultar ':'Mostrar ')+label.toLowerCase()} aria-pressed={show} onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button>
    </div>{hint&&<p id={name+'-hint'} className="auth-hint">{hint}</p>}{error&&<p id={name+'-error'} className="auth-field-error" role="alert">{error}</p>}
  </div>;
}
