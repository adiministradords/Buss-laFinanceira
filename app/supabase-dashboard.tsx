'use client';
import {useEffect,useState} from 'react';
import {getSupabase} from '../lib/supabase-client';
import Platform from './platform';

/** No financial data renders before verified login. Every data API separately verifies the JWT. */
export default function SupabaseDashboard(){const [userId,setUserId]=useState(''),[error,setError]=useState('');useEffect(()=>{
  let active=true;let unsubscribe=()=>{};
  async function check(){try{const client=await getSupabase();const {data,error}=await client.auth.getUser();if(!active)return;if(error||!data.user){setUserId('');location.replace('/login');return}if(!data.user.email_confirmed_at){setError('Confirme seu e-mail antes de entrar.');return}setUserId(data.user.id)}catch(error){if(active)setError(error instanceof Error?error.message:'Não foi possível verificar sua sessão.')}}
  getSupabase().then(client=>{if(!active)return;const {data}=client.auth.onAuthStateChange(event=>{
    if(event==='SIGNED_OUT'){setUserId('');location.replace('/login')}
    // SDK callbacks stay synchronous; verification happens after the event lock is released.
    else if(['SIGNED_IN','TOKEN_REFRESHED','USER_UPDATED'].includes(event))setTimeout(check,0);
  });unsubscribe=()=>data.subscription.unsubscribe()}).catch(()=>{});
  check();window.addEventListener('focus',check);const timer=setInterval(check,60000);
  return()=>{active=false;unsubscribe();window.removeEventListener('focus',check);clearInterval(timer)};
},[]);if(!userId)return <div className="auth-loading" role="status">{error||'Abrindo seu espaço…'}{error&&<a href="/login">Voltar para o login</a>}</div>;return <Platform key={userId} cloudMode/>}
