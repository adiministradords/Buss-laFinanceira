import {requireChatGPTUser} from '../chatgpt-auth';
import FinEduca from '../platform';
export const dynamic='force-dynamic';
export default async function OriginalAccount(){await requireChatGPTUser('/conta-original');return <FinEduca/>}
