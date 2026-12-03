import fs from 'node:fs/promises';
import path from 'node:path';

// Explicit allowlist: never export .dev.vars, real environment values, tokens, runtime data or Git metadata.
const files=[
  'package.json','pnpm-lock.yaml','.env.example','.gitignore',
  'lib/plans.ts','lib/explanations.ts','app/calculation-explanation.tsx','supabase/upgrade-profile-plan.sql','lib/auth-config.ts','lib/supabase-client.ts','lib/supabase-server.ts','lib/supabase-auth.ts','lib/cloud-state.ts','lib/local-auth.ts','lib/local-avatar.ts',
  'app/auth-screen.tsx','app/supabase-auth-screen.tsx','app/auth-callback.tsx','app/auth/callback/page.tsx','app/dashboard/page.tsx','app/supabase-dashboard.tsx','app/redefinir-senha/page.tsx','app/migrar-dados/page.tsx',
  'app/platform.tsx','app/profile-photo.tsx','app/compact-overview.tsx','app/termos-e-privacidade/page.tsx','app/date-input.tsx','app/support-center.tsx',
  'app/api/auth/config/route.ts','app/api/supabase/data/route.ts','app/api/supabase/avatar/route.ts','app/api/supabase/import/route.ts',
  'supabase/schema.sql','supabase/verify.sql','supabase/templates/confirmation.html','supabase/templates/recovery.html',
  'scripts/test-supabase-auth.mjs','scripts/test-cloud-state.mjs','scripts/test-supabase-sql.mjs','scripts/test-supabase-api.mjs','scripts/export-supabase-code.mjs',
];
const languages={'.ts':'typescript','.tsx':'tsx','.mjs':'javascript','.json':'json','.yaml':'yaml','.sql':'sql','.html':'html','.example':'dotenv'};
let output='# Código completo — integração Supabase\n\nArquivos integrais criados ou alterados na implementação, com comentários nos pontos de configuração, autenticação, autorização, persistência e migração. Não inclui credenciais reais, dados de usuários ou arquivos privados de ambiente. A integração preserva o visual existente; os ajustes posteriores de navegação e foco estão registrados no update log.\n\nO banco do projeto já recebeu a migração. A ativação de produção aguarda a configuração e homologação de URLs/e-mail descrita em [INTEGRACAO_SUPABASE.md](INTEGRACAO_SUPABASE.md).\n\n';
for(const file of files){
  const content=await fs.readFile(file,'utf8');
  output+='## '+file+'\n\n```'+(languages[path.extname(file)]||'text')+'\n'+content.trimEnd()+'\n```\n\n';
}
await fs.writeFile('docs/CODIGO_SUPABASE.md',output);
console.log('Código exportado: '+files.length+' arquivos; ambientes reais e dados privados excluídos.');
