import {z} from 'zod';
import {cloudIdentity,cloudError,CloudHttpError,json} from '../../../../lib/supabase-server';
import {cloudStateSchema,emptyCloudState,mutateCloudState} from '../../../../lib/cloud-state';
import {CatalogError} from '../../../../lib/catalog';
import {boundedBody} from '../../../../lib/request-body';
export const dynamic='force-dynamic';

export async function GET(request:Request){try{
  const {client,user}=await cloudIdentity(request);
  const [state,profile]=await Promise.all([
    client.from('bussola_state').select('data,revision').eq('id',user.id).maybeSingle(),
    client.from('profiles').select('name,email,plan').eq('id',user.id).single(),
  ]);
  if(state.error||profile.error)throw new Error('DATABASE');
  // A private raw export remains available even if a damaged record cannot pass UI validation.
  const raw=state.data?.data||emptyCloudState();
  const data=new URL(request.url).searchParams.get('export')==='1'?raw:cloudStateSchema.parse(raw);
  return json({...data,revision:state.data?.revision||0,user:{id:user.id,name:profile.data.name,email:user.email,plan:profile.data.plan}});
}catch(error){return cloudError(error)}}

export async function POST(request:Request){try{
  const {client,user}=await cloudIdentity(request,true);
  const body=z.object({action:z.string(),data:z.unknown().optional(),id:z.unknown().optional(),expectedUserId:z.string().uuid(),expectedRevision:z.number().int().nonnegative()}).parse(JSON.parse(new TextDecoder().decode(await boundedBody(request,12000))));
  if(body.expectedUserId!==user.id)throw new CloudHttpError('A conta ativa mudou. Atualize a página antes de salvar.',409);
  const current=await client.from('bussola_state').select('data,revision').eq('id',user.id).maybeSingle();
  if(current.error)throw new Error('DATABASE');
  if((current.data?.revision||0)!==body.expectedRevision)throw new CloudHttpError('Os dados mudaram em outro dispositivo. Atualize o painel e tente novamente.',409);
  const next=mutateCloudState(current.data?.data||emptyCloudState(),body.action,body.data,body.id);
  const write=await client.rpc('save_bussola_state',{p_expected_revision:body.expectedRevision,p_data:next});
  if(write.error){if(write.error.code==='40001')throw new CloudHttpError('Os dados mudaram em outro dispositivo. Atualize o painel e tente novamente.',409);throw new Error('DATABASE')}
  if(body.action==='deleteAccount'){
    const removal=await client.storage.from('bussola-avatars').remove([user.id+'/avatar']);
    if(removal.error)throw new CloudHttpError('Os registros foram apagados, mas a foto não pôde ser removida. Tente remover a foto novamente.',500);
  }
  return json({ok:true,revision:write.data});
}catch(error){if(error instanceof z.ZodError)return json({error:error.issues[0]?.message||'Confira os campos.'},400);if(error instanceof CatalogError)return json({error:error.message},400);return cloudError(error)}}
