'use client';
import {useEffect,useRef,useState} from 'react';
import type {MouseEvent} from 'react';
import {AccessLayout,AccessTitle} from './access-layout';
import SupabaseAuthScreen from './supabase-auth-screen';
import {getAuthConfig} from '../lib/supabase-client';
import {CheckCircle2,Eye,EyeOff,LoaderCircle,LockKeyhole,Mail,UserRound} from 'lucide-react';
import {getLocalUser,LocalAuthError,loginLocal,registerLocal,requestLocalRecovery,resetLocalPassword,validLocalRecovery} from '../lib/local-auth';
type Mode='login'|'signup'|'recovery'|'reset';
const copy={login:{title:'Bem-vindo de volta!',subtitle:'Acesse sua conta para cuidar do seu negócio.',button:'Entrar'},signup:{title:'Crie sua conta',subtitle:'Crie sua conta gratuitamente e comece a organizar as finanças do seu negócio.',button:'Criar minha conta'},recovery:{title:'Esqueceu sua senha?',subtitle:'Não se preocupe. Informe seu e-mail para recuperar o acesso à sua conta local.',button:'Gerar link de recuperação'},reset:{title:'Um novo começo.',subtitle:'Escolha uma nova senha para voltar a cuidar do seu negócio.',button:'Salvar nova senha'}};
function LocalAuthScreen({mode}:{mode:Mode}){const lock=useRef(false);const [busy,setBusy]=useState(false),[errors,setErrors]=useState<Record<string,string>>({}),[success,setSuccess]=useState(''),[token,setToken]=useState(''),[valid,setValid]=useState<boolean|null>(null),[recoveryLink,setRecoveryLink]=useState(''),[checked,setChecked]=useState(false);
useEffect(()=>{try{if(mode==='login'&&getLocalUser()){location.replace('/dashboard');return}if(mode==='reset'){const t=new URLSearchParams(location.hash.slice(1)).get('token')||'';setToken(t);setValid(validLocalRecovery(t));}}catch(e:any){setErrors({form:e.message})}finally{setChecked(true)}},[mode]);
async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(lock.current)return;lock.current=true;setErrors({});setBusy(true);const f=new FormData(e.currentTarget);try{if(mode==='login'){await loginLocal(String(f.get('email')),String(f.get('password')));location.assign('/dashboard');return}if(mode==='signup'){await registerLocal(String(f.get('username')),String(f.get('email')),String(f.get('password')),String(f.get('confirmation')),f.get('terms')==='on');location.replace('/dashboard');return}if(mode==='recovery'){const t=requestLocalRecovery(String(f.get('email')));setRecoveryLink('/redefinir-senha#token='+t);setSuccess('Se existir uma conta vinculada a esse e-mail neste navegador, o link de teste abaixo permitirá redefinir sua senha.')}if(mode==='reset'){await resetLocalPassword(token,String(f.get('password')),String(f.get('confirmation')));setSuccess('Senha atualizada! Entre novamente com sua nova senha.');history.replaceState(null,'','/redefinir-senha')}}catch(e:any){setErrors({[e instanceof LocalAuthError?e.field:'form']:e.message||'Não foi possível continuar. Tente novamente.'})}finally{lock.current=false;setBusy(false)}}
const c=copy[mode];const showForm=!success&&!(mode==='reset'&&valid===false);
return <>
<AccessTitle>{success?(mode==='signup'?'Tudo pronto para começar!':mode==='reset'?'Senha atualizada!':'Vamos recuperar seu acesso.'):c.title}</AccessTitle>
<p className="auth-subtitle">{success||c.subtitle}</p>{errors.form&&<div className="auth-error" role="alert">{errors.form}</div>}
{success?<div className="auth-success" role="status"><CheckCircle2 size={37}/>{mode==='recovery'?<><p>Nesta demonstração, nenhum e-mail é enviado. O link funciona apenas neste navegador, por 15 minutos e uma única vez.</p><a href={recoveryLink} className="button primary full">Abrir link de teste</a><a href="/recuperar-senha" className="auth-text-link">Usar outro e-mail</a></>:<><p>{mode==='signup'?'Seu cadastro foi salvo neste navegador. Não é necessário confirmar o e-mail nesta versão.':'Agora você pode retomar sua jornada financeira.'}</p></>}</div>:mode==='reset'&&valid===false?<div className="auth-invalid"><p role="alert">Este link é inválido, expirou ou já foi utilizado. Solicite um novo link de recuperação.</p><a className="button primary full" href="/recuperar-senha">Solicitar novo link</a></div>:showForm&&<form onSubmit={submit} className="auth-form" aria-busy={busy}>{mode==='signup'&&<InputField name="username" label="Nome de usuário" placeholder="Escolha seu nome de usuário" icon={UserRound} error={errors.username} autoComplete="username" minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]{3,24}" hint="De 3 a 24 letras, números ou sublinhados."/>}{mode!=='reset'&&<InputField name="email" label={mode==='recovery'?'E-mail cadastrado':'E-mail'} placeholder={mode==='signup'?'Digite seu melhor e-mail':'Digite seu e-mail'} icon={Mail} type="email" autoComplete="email" maxLength={254} error={errors.email}/>}{(mode==='login'||mode==='signup'||mode==='reset')&&<PasswordField name="password" label={mode==='reset'?'Nova senha':'Senha'} placeholder={mode==='login'?'Digite sua senha':mode==='reset'?'Crie sua nova senha':'Crie uma senha'} autoComplete={mode==='login'?'current-password':'new-password'} error={errors.password} minLength={mode==='login'?undefined:8} hint={mode==='login'?undefined:'Pelo menos 8 caracteres. Use uma senha apenas para este teste.'}/>}{(mode==='signup'||mode==='reset')&&<PasswordField name="confirmation" label={mode==='reset'?'Confirmar nova senha':'Confirmar senha'} placeholder="Confirme sua senha" autoComplete="new-password" error={errors.confirmation} minLength={8}/>}{mode==='login'&&<a className="auth-forgot" href="/recuperar-senha">Esqueceu sua senha?</a>}{mode==='signup'&&<div className="auth-terms"><label><input type="checkbox" name="terms" required/><span>Li e concordo com os <a href="/termos-e-privacidade#termos" target="_blank" rel="noreferrer">Termos de Uso</a> e a <a href="/termos-e-privacidade#privacidade" target="_blank" rel="noreferrer">Política de Privacidade</a>.</span></label>{errors.terms&&<p className="auth-field-error" role="alert">{errors.terms}</p>}</div>}<button disabled={busy||!checked} className="button primary full auth-submit" type="submit">{busy?<><LoaderCircle size={18} className="auth-spinner"/> {mode==='login'?'Entrando…':'Aguarde…'}</>:c.button}</button></form>}
</>}

function InputField({name,label,icon:Icon,error,hint,...props}:any){return <div className="auth-field"><label htmlFor={name}>{label}</label><div className={'auth-input-wrap '+(error?'has-error':'')}><Icon size={18}/><input id={name} name={name} required aria-invalid={!!error} aria-describedby={error?name+'-error':hint?name+'-hint':undefined} {...props}/></div>{hint&&<p id={name+'-hint'} className="auth-hint">{hint}</p>}{error&&<p id={name+'-error'} className="auth-field-error" role="alert">{error}</p>}</div>}
function PasswordField({name,label,error,hint,...props}:any){const [show,setShow]=useState(false);return <div className="auth-field"><label htmlFor={name}>{label}</label><div className={'auth-input-wrap '+(error?'has-error':'')}><LockKeyhole size={18}/><input id={name} name={name} required type={show?'text':'password'} maxLength={128} aria-invalid={!!error} aria-describedby={error?name+'-error':hint?name+'-hint':undefined} {...props}/><button type="button" aria-label={(show?'Ocultar ':'Mostrar ')+label.toLowerCase()} aria-pressed={show} onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>{hint&&<p id={name+'-hint'} className="auth-hint">{hint}</p>}{error&&<p id={name+'-error'} className="auth-field-error" role="alert">{error}</p>}</div>}

const accessLinks = {login: '/login', signup: '/cadastro'} as const;
type EntryMode = keyof typeof accessLinks;

export default function AuthScreen({mode: initialMode}: {mode: Mode}) {
  const [entryMode, setEntryMode] = useState(initialMode);
  const [animate, setAnimate] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const [provider, setProvider] = useState('');
  const [error, setError] = useState('');
  const canSwitch = initialMode === 'login' || initialMode === 'signup';
  const mode = canSwitch ? entryMode : initialMode;

  useEffect(() => {
    let active = true;
    getAuthConfig().then(config => {
      if (active) setProvider(config.provider);
    }).catch(error => {
      if (active) setError(error.message);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!canSwitch) return;
    function syncMode() {
      const path = location.pathname;
      if (path === accessLinks.login || path === accessLinks.signup) {
        setAnimate(true);
        setEntryMode(path === accessLinks.signup ? 'signup' : 'login');
      }
    }
    window.addEventListener('popstate', syncMode);
    return () => window.removeEventListener('popstate', syncMode);
  }, [canSwitch]);

  useEffect(() => {
    if (animate) panel.current?.querySelector<HTMLElement>('#auth-title')?.focus({preventScroll: true});
  }, [mode, animate]);

  function switchMode(event: MouseEvent<HTMLAnchorElement>, next: EntryMode) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (mode === next) return;
    history.pushState(null, '', accessLinks[next]);
    setAnimate(true);
    setEntryMode(next);
  }

  if (!provider) return <div className="auth-loading" role="status">
    {error || 'Preparando seu acesso…'}{error && <a href="/login">Tentar novamente</a>}
  </div>;

  const destination: EntryMode = mode === 'login' ? 'signup' : 'login';
  const navigation = canSwitch && <a href={accessLinks[destination]} onClick={event => switchMode(event, destination)}>
    {destination === 'signup' ? 'Cadastrar' : 'Entrar'}
  </a>;

  return <AccessLayout navigation={navigation} signup={mode === 'signup'}>
    <div key={mode} ref={panel} className="auth-panel" data-slide={animate && canSwitch ? mode : undefined}>
      {provider === 'supabase' ? <SupabaseAuthScreen mode={mode}/> : <LocalAuthScreen mode={mode}/>}
    </div>
  </AccessLayout>;
}
