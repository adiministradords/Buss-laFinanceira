import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

// Real PostgreSQL in memory. Auth/Storage schemas below are fixtures, not production replacements.
const db=new PGlite();
const a='81000000-0000-4000-8000-000000000001',b='81000000-0000-4000-8000-000000000002';
try {
  await db.exec(`create role anon;create role authenticated;create schema auth;create schema storage;
    create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb default '{}',created_at timestamptz default now());
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema auth,storage to anon,authenticated;
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);
    alter table storage.objects enable row level security;
    grant select,insert,update,delete on storage.objects to anon,authenticated;
    create function storage.foldername(path text) returns text[] language sql immutable as $$select (string_to_array(path,'/'))[1:array_length(string_to_array(path,'/'),1)-1]$$;
    insert into auth.users(id,email,raw_user_meta_data) values('${a}','a@example.invalid','{"username":"Anterior"}');`);
  await db.exec(await fs.readFile(new URL('../supabase/schema.sql',import.meta.url),'utf8'));
  assert.equal((await db.query("select has_column_privilege('authenticated','public.profiles','plan','UPDATE') as allowed")).rows[0].allowed,false);
  assert.equal((await db.query("select has_column_privilege('authenticated','public.profiles','plan','SELECT') as allowed")).rows[0].allowed,true);

  await db.query('insert into auth.users(id,email,raw_user_meta_data) values($1,$2,$3)',[b,'b@example.invalid',{username:'Novo',role:'admin'}]);
  assert.equal((await db.query('select count(*)::int n from public.profiles')).rows[0].n,2);
  assert.equal((await db.query('select public from storage.buckets')).rows[0].public,false);
  async function role(uid,action,role='authenticated'){
    await db.exec('set role '+role);await db.query("select set_config('request.jwt.claim.sub',$1,false)",[uid||'']);
    try{return await action()}finally{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub','',false)")}
  }
  const profile=await role(a,()=>db.query('select * from public.profiles'));
  assert.equal(profile.rows.length,1);assert.equal(profile.rows[0].name,'Anterior');assert.equal(profile.rows[0].id,a);
  assert.equal((await role(b,()=>db.query('select * from public.profiles where id=$1',[a]))).rows.length,0);
  assert.equal((await role(b,()=>db.query('update public.profiles set name=$1 where id=$2 returning id',['Ataque',a]))).rows.length,0);
  await assert.rejects(role(a,()=>db.query('update public.profiles set email=$1 where id=$2',['changed@example.invalid',a])),error=>error.code==='42501');
  await assert.rejects(role(a,()=>db.query('update public.profiles set id=$1 where id=$2',[b,a])),error=>error.code==='42501');
  await role(a,()=>db.query('update public.profiles set name=$1 where id=$2',['Editado',a]));
  await db.query('update auth.users set email=$1 where id=$2',['updated@example.invalid',a]);
  assert.deepEqual((await db.query('select name,email from profiles where id=$1',[a])).rows[0],{name:'Editado',email:'updated@example.invalid'});
  await assert.rejects(role(null,()=>db.query('select * from public.profiles'),'anon'),error=>error.code==='42501');
  await assert.rejects(role(null,()=>db.query("select public.save_bussola_state(0,'{}')"),'anon'),error=>error.code==='42501');
  const save=(uid,revision,data)=>role(uid,()=>db.query('select public.save_bussola_state($1,$2) revision',[revision,data]));
  assert.equal((await save(a,0,{movements:[]})).rows[0].revision,1);
  assert.equal((await role(b,()=>db.query('select * from public.bussola_state'))).rows.length,0);
  await assert.rejects(role(b,()=>db.query('insert into public.bussola_state(id,data) values($1,$2)',[a,{stolen:true}])),error=>error.code==='42501');
  await assert.rejects(role(a,()=>db.query('update public.bussola_state set id=$1 where id=$2',[b,a])),error=>error.code==='42501');
  assert.equal((await save(a,1,{movements:[{test:'same user, second device'}]})).rows[0].revision,2);
  await assert.rejects(save(a,1,{movements:[]}),error=>error.code==='40001');
  await role(a,()=>db.query('insert into storage.objects(bucket_id,name) values($1,$2)',['bussola-avatars',a+'/avatar']));
  assert.equal((await role(a,()=>db.query('select * from storage.objects'))).rows.length,1);
  assert.equal((await role(b,()=>db.query('select * from storage.objects'))).rows.length,0);
  await assert.rejects(role(b,()=>db.query('insert into storage.objects(bucket_id,name) values($1,$2)',['bussola-avatars',a+'/avatar'])),error=>error.code==='42501');
  assert.equal((await role(b,()=>db.query('delete from storage.objects returning id'))).rows.length,0);
  assert.equal((await role(null,()=>db.query('select * from storage.objects'),'anon')).rows.length,0);
  const security=await db.query("select relname,relrowsecurity from pg_class where relname in ('profiles','bussola_state')");
  assert(security.rows.every(row=>row.relrowsecurity));
  assert.equal((await db.query("select prosecdef from pg_proc where proname='save_bussola_state'")).rows[0].prosecdef,false);
  await db.query('delete from auth.users where id=$1',[a]);
  assert.equal((await db.query('select * from public.profiles where id=$1',[a])).rows.length,0);
  assert.equal((await db.query('select * from public.bussola_state where id=$1',[a])).rows.length,0);
  console.log('PASS: PostgreSQL profile trigger/backfill, email sync, column permissions, anonymous denial, per-user RLS, ownership checks, optimistic locking, private photos and Auth cascade.');
} finally {await db.close()}
