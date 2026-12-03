'use client';
import {useEffect,useState} from 'react';
import {getLocalUser} from '../../lib/local-auth';
import FinEduca from '../platform';
import SupabaseDashboard from '../supabase-dashboard';
import {getAuthConfig} from '../../lib/supabase-client';
export function LocalDashboard(){const [ready,setReady]=useState(false);const [error,setError]=useState('');useEffect(()=>{function check(){try{if(!getLocalUser()){location.replace('/login');return}setReady(true)}catch(e:any){setError(e.message)}}check();window.addEventListener('storage',check);window.addEventListener('focus',check);const timer=setInterval(check,60000);return()=>{window.removeEventListener('storage',check);window.removeEventListener('focus',check);clearInterval(timer)}},[]);if(!ready)return <div className="auth-loading" role="status">{error||'Abrindo seu espaço…'}{error&&<a href="/login">Voltar para o login</a>}</div>;return <FinEduca localMode/>}

export default function Dashboard(){const [provider,setProvider]=useState(''),[error,setError]=useState('');useEffect(()=>{let active=true;getAuthConfig().then(config=>{if(active)setProvider(config.provider)}).catch(error=>{if(active)setError(error.message)});return()=>{active=false}},[]);if(!provider)return <div className="auth-loading" role="status">{error||'Verificando seu acesso…'}</div>;return provider==='supabase'?<SupabaseDashboard/>:<LocalDashboard/>}
