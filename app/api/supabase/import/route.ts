import {z} from 'zod';
import {cloudIdentity,cloudError,CloudHttpError,json} from '../../../../lib/supabase-server';
import {cloudStateSchema,emptyCloudState} from '../../../../lib/cloud-state';
import {boundedBody} from '../../../../lib/request-body';
export const dynamic='force-dynamic';

/** Opt-in import of one verified person's ledger. Never accepts a password or local auth database. */
export async function POST(request:Request){try{
  const {client,user}=await cloudIdentity(request,true);
  const body=z.object({sourceLocalUserId:z.string().uuid(),sourceEmail:z.string().email(),state:cloudStateSchema}).strict().parse(JSON.parse(new TextDecoder().decode(await boundedBody(request,5*1024*1024))));
  if(!user.email||body.sourceEmail.trim().toLowerCase()!==user.email.toLowerCase())throw new CloudHttpError('Entre na conta em nuvem com o mesmo e-mail confirmado do cadastro local.',403);
  const result=await client.from('bussola_state').select('data,revision').eq('id',user.id).maybeSingle();
  if(result.error)throw new Error('DATABASE');
  const current=cloudStateSchema.parse(result.data?.data||emptyCloudState());
  if(current.imports.includes(body.sourceLocalUserId))return json({ok:true,alreadyImported:true});
  if(current.profile||current.movements.length||current.goals.length||current.products.length||current.sales.length||current.feedback.length)
    throw new CloudHttpError('A conta em nuvem já tem registros. Exporte os dois conjuntos antes de fazer uma conciliação manual; nenhum dado foi substituído.',409);
  const data=cloudStateSchema.parse({...body.state,imports:[body.sourceLocalUserId]});
  const saved=await client.rpc('save_bussola_state',{p_expected_revision:result.data?.revision||0,p_data:data});
  if(saved.error){if(saved.error.code==='40001')throw new CloudHttpError('Os dados mudaram durante a importação. Atualize a página e tente novamente.',409);throw new Error('DATABASE')}
  return json({ok:true});
}catch(error){if(error instanceof z.ZodError)return json({error:'O arquivo local está inconsistente ou contém campos não permitidos. Nenhum dado foi importado.'},400);return cloudError(error)}}
