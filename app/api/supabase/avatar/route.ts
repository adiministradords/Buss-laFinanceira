import {cloudIdentity,cloudError,CloudHttpError,json,privateHeaders} from '../../../../lib/supabase-server';
import {boundedBody} from '../../../../lib/request-body';
import {MAX_AVATAR_BYTES,validateAvatarFile} from '../../../../lib/avatar-file';
export const dynamic='force-dynamic';
const bucket='bussola-avatars';

export async function GET(request:Request){try{
  const {client,user}=await cloudIdentity(request);
  const result=await client.storage.from(bucket).download(user.id+'/avatar');
  if(result.error){if(['404','400'].includes(String(result.error.statusCode)))return new Response(null,{status:204,headers:privateHeaders});throw new Error('STORAGE')}
  return new Response(result.data,{headers:{...privateHeaders,'Content-Type':result.data.type||'image/jpeg','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
}catch(error){return cloudError(error)}}

export async function POST(request:Request){try{
  const {client,user}=await cloudIdentity(request,true);
  const contentType=request.headers.get('content-type')||'';
  if(!contentType.startsWith('multipart/form-data'))throw new CloudHttpError('Envie uma imagem por formulário.');
  const bytes=await boundedBody(request,MAX_AVATAR_BYTES+16384);
  const form=await new Response(bytes,{headers:{'Content-Type':contentType}}).formData();
  const file=form.get('photo');
  if(!(file instanceof File))throw new CloudHttpError('Selecione uma imagem válida.');
  try{validateAvatarFile(new Uint8Array(await file.arrayBuffer()),file.type,file.size)}catch(error){throw new CloudHttpError(error instanceof Error?error.message:'Imagem inválida.',file.size>MAX_AVATAR_BYTES?413:400)}
  const result=await client.storage.from(bucket).upload(user.id+'/avatar',file,{upsert:true,contentType:file.type,cacheControl:'0'});
  if(result.error)throw new Error('STORAGE');
  return json({ok:true});
}catch(error){return cloudError(error)}}

export async function DELETE(request:Request){try{
  const {client,user}=await cloudIdentity(request,true);
  const result=await client.storage.from(bucket).remove([user.id+'/avatar']);
  if(result.error)throw new Error('STORAGE');return json({ok:true});
}catch(error){return cloudError(error)}}
