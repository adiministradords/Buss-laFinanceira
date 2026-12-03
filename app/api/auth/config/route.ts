import {serverAuthConfig,json} from '../../../../lib/supabase-server';
export const dynamic='force-dynamic';
/** Only the validated anon/public key is exposed. Runtime secrets never reach the browser. */
export function GET(){try{return json(serverAuthConfig())}catch{return json({error:'A autenticação em nuvem ainda não foi configurada. Tente novamente mais tarde.'},503)}}
