# Bússola Financeira — autenticação e dados no Supabase

## Recuperação de senha no site atual

Na tela de login, **Esqueceu sua senha?** solicita um link para o e-mail cadastrado. Com o modelo padrão do Supabase, abra o link no navegador em que iniciou o pedido. Para usar o modelo em português, copie [recovery.html](../supabase/templates/recovery.html) para **Authentication → Emails → Templates → Reset password** no painel do Supabase e confira o fluxo com uma conta de teste.

## Registro da integração inicial

Entrega de 27/10/2026. Stack identificada no código: **React 19, TypeScript e Vinext/Vite, compatível com a estrutura de rotas do Next.js, hospedado em Cloudflare Workers pelo Sites**. A versão anterior usava cadastro local no navegador; contas anteriores do ChatGPT possuem um acesso separado e permanecem preservadas.

## Situação desta entrega

A integração foi implementada e o projeto **BússulaFinanceira** (`lbbpxuhojzzoajoijyvm`) foi identificado pelo plugin após sua criação. A migração `bussola_auth_and_private_ledger` já foi aplicada: tabelas, gatilho, RLS, função de gravação e bucket privado estão configurados. Os testes com dois usuários fictícios no PostgreSQL real passaram, e a transação de teste foi revertida sem deixar usuários ou registros. A URL e a chave pública já foram cadastradas no ambiente do site. O provedor de e-mail e a confirmação estão habilitados no projeto; a API recusou acesso anônimo aos perfis com HTTP 401. Os advisories de segurança e desempenho retornaram sem apontamentos.

**A autenticação em nuvem ainda aguarda ativação pública**: é necessário concluir no painel Supabase as URLs de retorno, a confirmação, os templates e o SMTP e homologar o recebimento de e-mails. Como essa configuração não foi confirmada, `SUPABASE_ENABLED` permanece desligado na produção e o site preserva o acesso anterior. Na prévia de desenvolvimento a conexão pode ser conferida com a configuração ligada. Nenhum envio real de e-mail foi afirmado como concluído.

Nenhum layout, folha de estilos, paleta, componente visual ou posição dos campos foi redesenhado. As telas de login, cadastro e recuperação reutilizam a estrutura e as classes originais. A importação possui uma página própria com as mesmas classes visuais.

## O que está implementado

- Cadastro por `signUp`, login por `signInWithPassword` e saída por `signOut`.
- Cliente único no navegador em `lib/supabase-client.ts`, com sessão persistente, renovação automática e PKCE. Apenas os tokens de sessão necessários ao SDK ficam neste dispositivo; contas, senhas e registros não usam uma base local quando o Supabase está ativo.
- Confirmação do endereço em `/auth/callback`; painel libera a interface após `getUser()` e redireciona visitantes sem sessão ao login.
- APIs de dados, importação e fotos verificam o JWT no servidor com `getUser(token)`. Cada requisição usa um cliente próprio com chave pública e JWT do usuário, preservando RLS. Não existe cliente administrativo nem `service_role` nesta integração.
- `profiles`, gatilho de criação/sincronização, RLS por `auth.uid()` e edição apenas do nome pelo usuário. O e-mail acompanha o Auth; não pode ser alterado diretamente na tabela pública.
- Movimentações, metas, produtos, vendas, feedback e perfil do negócio no registro privado `bussola_state`. Venda e receita são gravadas juntas; revisão otimista impede sobrescrita silenciosa entre dispositivos.
- Fotos em bucket privado, com políticas por pasta do UUID do usuário. O editor e o enquadramento existentes foram mantidos.
- Recuperação real por `resetPasswordForEmail`; página de redefinição, evento `PASSWORD_RECOVERY`, confirmação de senha, `updateUser` e encerramento de sessões após a alteração.
- Importação explícita do cadastro local, com verificação local da senha antiga, confirmação do mesmo e-mail no Supabase, backup, envio apenas do esquema financeiro e preservação dos originais. Não se importam senhas, hashes, sessões ou links locais.

## 1. Criar e identificar o projeto

1. Crie o projeto na conta Supabase que pretende usar para a Bússola Financeira. Guarde a senha do banco somente em seu gerenciador de senhas; ela não é necessária no navegador ou nesta integração.
2. Com a mesma conta conectada ao plugin, o projeto pode ser identificado pelo plugin, que também obtém a Project URL e a chave pública. Se preferir, informe a URL e a chave **anon pública**. Nunca envie `service_role`, chave `sb_secret_`, senha do banco ou senha SMTP no chat.
3. O código aceita a chave legada com papel `anon` e a chave pública moderna `sb_publishable_`. Ambas são públicas. Uma chave privilegiada ou de tipo desconhecido é recusada antes de ser enviada ao navegador.

## 2. Aplicar o SQL

1. Antes de aplicar, inspecione as tabelas existentes. O arquivo é uma instalação inicial: não substitui tabelas ou funções já existentes com o mesmo nome e não deve ser reaplicado cegamente.
2. Abra o **SQL Editor**, cole e execute **`supabase/schema.sql`**. O script está em uma transação. Cria perfis, gatilho, políticas, registro financeiro, função transacional e bucket privado de fotos.
3. Execute **`supabase/verify.sql`** e confira RLS habilitado, políticas de cada proprietário, gatilho e bucket com `public = false`.
4. Nas configurações da Data API, confirme que a API está habilitada e que `public` é um esquema exposto. Os `GRANT`s necessários já estão no SQL; permissões não substituem RLS.
5. Execute os advisories de segurança do projeto pelo plugin ou painel. Se já houver estrutura com os mesmos nomes, adapte o SQL depois da inspeção, preservando os dados existentes.

O gatilho usa uma função `SECURITY DEFINER` apenas porque o cadastro do Auth ocorre antes da existência de uma sessão `auth.uid()`. Ela fica no esquema privado `bussola_private`, com execução pública revogada e contexto de gatilho restrito a `auth.users`. A função que grava registros financeiros é `SECURITY INVOKER`, mantendo as políticas RLS ativas.

## 3. Authentication → URL Configuration

Configure **Site URL**:

```text
https://fineduca-negocios.tunedflea4.chatgpt.site
```

Adicione **Redirect URLs** exatas:

```text
https://fineduca-negocios.tunedflea4.chatgpt.site/auth/callback
https://fineduca-negocios.tunedflea4.chatgpt.site/redefinir-senha
http://localhost:5173/auth/callback
http://localhost:5173/redefinir-senha
```

O comando local deste projeto usa a porta 5173. Se mudar a porta, cadastre as duas URLs correspondentes. Use endereços exatos na produção, sem curingas amplos. A prévia interna do agente não precisa entrar na configuração de produção.

## 4. Provedor de e-mail e confirmação de cadastro

1. Em **Authentication → Sign In / Providers → Email** (ou **Providers → Email**, conforme a interface), habilite autenticação por e-mail e senha e novos cadastros.
2. **Mantenha a confirmação de e-mail habilitada**, especialmente antes de liberar a importação de dados antigos. O vínculo entre o cadastro local e a conta em nuvem depende da propriedade do mesmo endereço confirmado.
3. Configure senha mínima de **8 caracteres** ou mais. A interface exige de 8 a 128 e confirmação idêntica; se aumentar a regra no servidor, ajuste os limites da interface também.
4. Defina a validade dos tokens de e-mail e revise os limites de envio. Um link só pode ser resgatado uma vez.
5. Ajuste o prazo de expiração do JWT e as opções de segurança conforme sua operação. O encerramento de sessões revoga a renovação; tokens de acesso já emitidos têm prazo próprio. As APIs usam `getUser` como verificação no servidor e as políticas restringem cada conta.

## 5. Templates de e-mail em português

Em **Authentication → Email Templates**:

| Template | Assunto sugerido | Corpo fornecido |
| --- | --- | --- |
| Confirm signup | Confirme seu cadastro — Bússola Financeira | `supabase/templates/confirmation.html` |
| Reset password | Redefina sua senha — Bússola Financeira | `supabase/templates/recovery.html` |

Cole os arquivos completos nos respectivos corpos. Eles usam `{{ .RedirectTo }}` definido pelo código e `{{ .TokenHash }}`. A confirmação aponta para `/auth/callback?token_hash=...&type=email`; a recuperação para `/redefinir-senha?token_hash=...&type=recovery`.

Esse formato permite abrir o e-mail em outro dispositivo: o token é verificado diretamente com `verifyOtp`. O fluxo PKCE com `?code=...` também é reconhecido pelo SDK, mas, sem os templates fornecidos, depende do navegador que iniciou a solicitação. Não troque o token pelo identificador ou e-mail do usuário e não copie tokens de exemplo para produção.

A página retira os parâmetros da URL após o resgate e usa `no-referrer`. Ela só libera a nova senha após recuperação válida. Uma sessão comum já aberta não basta para entrar nesse formulário. Ao recarregar a página, um marcador temporário sem tokens restaura a tela por até 15 minutos; a alteração continua dependendo da sessão verificada pelo Supabase.

## 6. Configurar SMTP próprio

1. Contrate ou use um provedor de e-mail transacional que ofereça SMTP e autorize seu domínio remetente.
2. Configure e valide os registros de domínio indicados pelo provedor, incluindo SPF/DKIM e a política DMARC adequada.
3. Em **Authentication → Email / SMTP Settings**, habilite SMTP personalizado e preencha host, porta/TLS, usuário, senha, nome do remetente **Bússola Financeira** e endereço do seu domínio.
4. A senha SMTP fica no painel Supabase. Ela não entra no projeto do site, no JavaScript, no SQL ou nas variáveis públicas.
5. Desative rastreamento que reescreva links de autenticação e teste o recebimento e a abertura dos dois templates. Verifique também o spam.
6. Ajuste o limite de e-mails do Auth e a cota do provedor para o volume esperado. Não remova a confirmação de endereço para contornar falhas de envio.

Na documentação consultada em 27/10/2026, o envio padrão é voltado a testes, restrito a endereços da equipe do projeto e limitado a **2 e-mails por hora**, sujeito a mudanças. Ele não é adequado para liberar cadastro e recuperação a todos os clientes. Configure SMTP próprio antes da ativação pública.

## 7. Variáveis de ambiente e ativação

Use `.env.example` como referência. Para desenvolvimento Worker, copie para `.dev.vars`, ignorado pelo Git:

```dotenv
SUPABASE_ENABLED=false
SUPABASE_URL=https://SEU_PROJETO.supabase.co
SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA_ANON
```

Na produção, cadastre as mesmas variáveis no ambiente do site pelo Sites, sem gravar valores reais no repositório ou em `.openai/hosting.json`. O código usa configuração de execução: a rota `/api/auth/config` disponibiliza somente URL e chave pública já validadas. Não há chave espalhada nos componentes nem necessidade de uma chave administrativa.

Ative **`SUPABASE_ENABLED=true` somente depois de aplicar o SQL e concluir URLs, confirmação e SMTP**. Publique uma versão para aplicar a revisão das variáveis de ambiente e recarregue o navegador. O acesso padrão então passa a usar Supabase; o cadastro local deixa de receber novos usuários nesse fluxo. O acesso anterior com ChatGPT permanece em `/conta-original`.

URL e chave pública já estão configuradas. Até concluir a configuração manual de URLs/e-mail e a homologação, o indicador de produção fica desligado. Isso preserva o acesso publicado e não representa autenticação em nuvem já ativa.

## 8. Migração segura dos cadastros locais

Os hashes PBKDF2 locais não são convertidos em senhas nem importados no Auth. Cada pessoa deve:

1. Criar e confirmar uma conta Supabase com **o mesmo e-mail** do cadastro antigo, escolhendo uma senha para a nova conta.
2. No navegador onde estão os registros antigos, entrar nessa conta em nuvem e acessar **Configurações → Importar meus dados locais**.
3. Informar a senha antiga no formulário. A comparação PBKDF2 acontece apenas no navegador, sem alterar a senha do Supabase nem enviar o hash.
4. Confirmar o download do backup e a importação. Somente os campos do esquema financeiro são enviados ao servidor.
5. O servidor verifica a identidade, a confirmação e a correspondência do e-mail. A conta de destino precisa estar vazia. Uma repetição do mesmo identificador é reconhecida, sem duplicar registros.
6. Conferir saldos, quantidades, datas, vendas e a foto no painel. Se houver uma foto local e não houver foto na nuvem, ela é copiada para o bucket privado. Falha na cópia da foto é informada e pode ser resolvida no editor existente.
7. Abrir outro dispositivo e conferir os mesmos dados. O original local e o backup continuam disponíveis. Não apague os dados antigos antes dessa conferência.

O armazenamento local de demonstração nunca foi uma fonte confiável de identidade. Por isso não há promoção automática de usuários locais, importação em massa de senhas ou associação de contas apenas por texto de e-mail. Contas ChatGPT antigas continuam separadas e podem ser exportadas pelo acesso original; não são vinculadas automaticamente à conta Supabase.

## 9. Checklist de homologação real

Os itens abaixo ficam **pendentes de homologação pela interface com o projeto e o SMTP configurados**:

- [ ] Cadastrar um e-mail controlado no dispositivo A; confirmar a mensagem e verificar a criação automática de `profiles`.
- [ ] Criar registros e uma foto no A; entrar com o mesmo e-mail/senha no B e conferir os dados.
- [ ] Recarregar o B e confirmar a sessão; sair e entrar novamente.
- [ ] Abrir `/dashboard` sem sessão e confirmar o redirecionamento ao login. Chamar a API sem token e com token inválido: ambos devem retornar 401.
- [ ] Criar uma segunda conta e conferir que não lê, altera, exclui ou substitui os dados/foto da primeira, inclusive pela Data API.
- [ ] Editar os mesmos dados em dois dispositivos: a gravação com revisão antiga deve retornar conflito, sem sobrescrever o outro dispositivo silenciosamente.
- [ ] Solicitar recuperação para um endereço cadastrado e outro não cadastrado: a mensagem não deve revelar existência.
- [ ] Receber o e-mail real, abrir a recuperação, confirmar a nova senha e entrar com ela. Conferir recusa da antiga.
- [ ] Abrir o e-mail em outro dispositivo usando o template fornecido.
- [ ] Reutilizar o mesmo link, testar um token alterado e deixar outro expirar: nenhum deve liberar a redefinição.
- [ ] Recarregar a tela durante a recuperação e conferir a restauração temporária do formulário.
- [ ] Importar um cadastro local correto; tentar senha errada, e-mail diferente, repetição e destino já preenchido. Conferir backup e preservação do original.
- [ ] Revisar os advisories de segurança do Supabase depois de aplicar o SQL.

## 10. Verificações automatizadas

Executadas com dados fictícios, sem enviar e-mails reais:

```bash
node --experimental-strip-types scripts/test-supabase-auth.mjs
node --experimental-strip-types scripts/test-cloud-state.mjs
node scripts/test-supabase-sql.mjs
node scripts/test-supabase-api.mjs
node --experimental-strip-types scripts/test-finance.mjs
node --experimental-strip-types scripts/test-catalog.mjs
node --experimental-strip-types scripts/test-local-auth.mjs
node node_modules/typescript/bin/tsc --noEmit
```

O teste de autenticação usa o SDK real com um serviço Auth simulado: cadastro, dois dispositivos, persistência, renovação, saída, recuperação neutra, evento, senha nova e link consumido. O teste SQL executa PostgreSQL em memória com papéis separados para validar gatilhos, permissões, RLS, conflito e fotos privadas. O teste da API usa o Worker compilado e o SDK real, com Auth/PostgREST/Storage simulados. Além disso, foram executadas no projeto real verificações transacionais do gatilho, da separação de perfis e registros entre duas identidades, da proteção do e-mail e do bloqueio de revisão antiga. Os testes foram revertidos e não deixaram usuários. Os advisories de segurança não apontaram problemas nas tabelas criadas. Isso não comprova entrega de mensagens: a homologação de URLs/SMTP e dos fluxos reais acima continua necessária.

O projeto continua um controle financeiro gerencial; a autenticação em nuvem não transforma os cálculos em apuração contábil. A exclusão no painel apaga os dados financeiros e a foto, preserva a conta Auth e encerra o acesso neste dispositivo. A exclusão definitiva da conta Auth requer um procedimento administrativo próprio, não implementado com chave privilegiada no navegador.

## Arquivos e fontes

O código completo da entrega está em `docs/CODIGO_SUPABASE.md`, com o conteúdo integral dos arquivos criados/alterados para a integração. O lockfile registra as versões exatas das dependências. O SQL e os dois templates também são entregues separadamente em `supabase/`.

Fontes oficiais consultadas:

- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/reference/javascript/auth-onauthstatechange
- https://supabase.com/docs/guides/auth/sessions/pkce-flow
- https://supabase.com/docs/guides/auth/auth-email-templates
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/auth/redirect-urls
- https://supabase.com/docs/guides/auth/row-level-security
- https://supabase.com/changelog


## Acesso e segurança nas Configurações

O cartão **Acesso e segurança** oferece a ação **Sair da conta**. O perfil exibe o e-mail do cadastro para consulta. A troca de senha na Bússola começa em **Esqueceu sua senha?**, na tela de login, e exige a validação da recuperação. Contas antigas autenticadas com ChatGPT gerenciam o acesso no próprio provedor.

### Plano da conta (versão 14)

A migração `bussola_profile_plan` adiciona `profiles.plan`, obrigatório, com valores `gratuito` e `plus`, padrão `gratuito`. Novas instalações já incluem o campo em `schema.sql`; instalações anteriores usam `upgrade-profile-plan.sql` uma única vez. O projeto conectado já recebeu a migração. O papel authenticated tem SELECT próprio e UPDATE(name); não recebe UPDATE(plan). Mudanças de plano são administrativas, sem endpoint público ou cobrança. O frontend lê o campo pelo endpoint autenticado. O modo local guarda o plano no cadastro local; não constitui autorização para benefícios pagos. O modo ChatGPT preserva o plano no JSON de profiles, protegido pela API.
