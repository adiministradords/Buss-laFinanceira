'use client';
import {useEffect,useState} from 'react';
import Brand from './brand';
import {AccessTitle} from './access-layout';
import {finishEmailLink} from '../lib/supabase-auth';

/** Email confirmation also works on another device when the supplied token-hash template is used. */
export default function AuthCallback(){const [error,setError]=useState('');useEffect(()=>{let active=true;finishEmailLink('email').then(()=>{if(active)location.replace('/dashboard')}).catch(error=>{if(active)setError(error.message)});return()=>{active=false}},[]);return <div className="auth-page"><header className="auth-header"><Brand/></header><main className="auth-main"><section className="auth-card"><AccessTitle>Confirmando seu acesso.</AccessTitle>{error?<><p className="auth-error" role="alert">{error}</p><a className="button primary full" href="/login">Voltar para o login</a></>:<p role="status">Validando o link enviado para seu e-mail…</p>}</section></main></div>}
