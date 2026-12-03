# Bússola Financeira — refinamento da versão 16

Data: 31/10/2026. Base: versão 15, commit 7b8d2714fcd34c08369f3e8d5b1345243ea8bda2.

## Resultado

Reconstrução do tema compartilhado a partir da referência enviada, com verde floresta, sálvia, marfim, cartões discretos, campos neutros e logo original preservada. Modo Simples como padrão, Modo Detalhado opcional, Configurações reorganizadas e acesso automático após cadastro quando o provedor estabelece uma sessão.

## Problemas encontrados e correções

1. **Estilos acumulados:** globals.css e reference-design.css sobrepunham versões de cartões, cores, contornos e espaçamentos. globals.css ficou com as importações; reference-design.css passou a concentrar a linguagem visual. Elementos de autenticação, painel, relatórios, metas, configurações, tabelas, formulários, catálogo, simuladores, calculadora e ajuda usam a mesma paleta e padrões. As formas irregulares e contrastes legados dos componentes auxiliares foram normalizados.
2. **Excesso de informação:** o painel mostrava indicadores e ferramentas simultaneamente. O modo padrão destaca receitas, despesas e resultado; análises adicionais permanecem acessíveis por navegação e seções expansíveis. Nenhuma ferramenta é bloqueada pela preferência.
3. **Formulário longo:** o registro agora começa por descrição, valor, data e categoria, com botões diretos de entrada e saída. Pagamento, previsão, natureza, recorrência e observações ficam em Mais opções. Editar um lançamento com características especiais abre essas opções. Valores e datas continuam validados pelas regras existentes.
4. **Configurações:** a grade compartilhada e os controles flutuantes contribuíam para colisões. Foi criada uma grade própria, com colunas minmax(0,1fr), cartões de altura intrínseca e ações no fluxo normal; uma coluna em telas pequenas. O botão flutuante redundante foi removido; os atalhos de registro continuam no painel e em Lançamentos. Nenhum campo de configuração foi removido.
5. **Rolagem horizontal:** o texto acessível do cabeçalho de ações da tabela podia ultrapassar o contêiner rolável. O contêiner agora estabelece o contexto de posicionamento; a tabela mantém sua rolagem interna sem ampliar a página.
6. **Cadastro interrompido:** o cadastro local criava o usuário, mas não a sessão. Agora estabelece uma sessão com a validade já adotada pelo login e redireciona para /dashboard. Se a gravação da sessão falhar, o novo usuário é revertido sem apagar contas anteriores. Um bloqueio evita submissões repetidas durante a operação.

## Usabilidade, linguagem e acessibilidade

- “Adicionar receita”, “Registrar despesa”, “Quanto sobrou”, “Recebido” e “Pago” tornam as ações e situações mais diretas.
- O painel explica que o resultado usa o mês do lançamento, inclui valores previstos e não equivale ao dinheiro disponível em caixa.
- A Calculadora de lucro começa com os totais reais do mês. A margem reutiliza o resultado existente e trata receita zero; impostos não são descontados duas vezes. Simulações de preço e demais ferramentas continuam disponíveis.
- Introdução breve, opcional e expansível; pode ser ignorada, concluída e revista nas Configurações.
- Preferências opcionais de familiaridade com tecnologia, finanças e escolaridade. Escolaridade não altera permissões, capacidade presumida nem disponibilidade de recursos.
- Modo Simples e Detalhado são escolhas livres. Contas sem preferências recebem o padrão simples.
- Preferências isoladas por conta nos adaptadores local, ChatGPT/D1 e Supabase. Atualizar perfil preserva preferências e plano.
- Tema claro/escuro também preservado nas telas de acesso, sem forçar tema claro ao carregar.
- Rótulos, mensagens de erro, controles semânticos, foco inicial e retorno de foco após fechar/salvar modal. Escape fecha o modal quando não há gravação; a navegação por Tab ignora campos em seções fechadas. Menu móvel fechado não fica acessível pelo teclado.
- Datas continuam usando DateInput compartilhado. A apresentação nativa segue a localidade do navegador; os valores persistidos continuam AAAA-MM-DD.
- Sem emojis novos ou alteração do arquivo da logo original.

## Autenticação

O serviço existente foi mantido. No modo local, a sessão passa a ser criada ao cadastrar. Não foi introduzido outro provedor nem enfraquecida a exigência de HTTPS para Web Crypto.

No Supabase, registerCloud usa o cliente SDK existente e aproveita data.session de signUp. Não executa um segundo login e não armazena a senha enviada. Se a confirmação de e-mail for obrigatória, mostra a instrução de confirmação. O callback existente verifica o link, estabelece a sessão e continua para o painel; tokens não são reutilizados e são removidos da URL. Login, logout, renovação de sessão e recuperação continuam nos fluxos existentes.

**Situação de produção:** a configuração anterior do Supabase continua desativada. O cadastro convencional publicado permanece local ao navegador; a alternativa ChatGPT/D1 permanece disponível. Não foram alterados SMTP, credenciais, confirmação de e-mail, RLS ou política de acesso do site. Ativação e entrega real de e-mail precisam ser validadas com a configuração efetiva do projeto.

## Preservação de dados e cálculos

Nenhuma alteração nas fórmulas de financial-rules.ts, schemas financeiros, identificação de movimentações, vínculo entre vendas e receitas ou regras de classificação. Preferências são adicionadas ao JSON já armazenado, sem migração de tabelas. As atualizações D1 preservam o plano e as preferências atuais. Supabase conserva controle de revisão e isolamento por usuário. Não foram criadas contas nem alterados registros de produção para testes.

## Arquivos alterados

| Arquivo | Responsabilidade |
| --- | --- |
| app/globals.css | Remoção das camadas visuais legadas |
| app/reference-design.css | Tema completo, componentes, responsividade e Configurações |
| app/platform.tsx | Modos, atalhos, navegação, integração dos formulários e foco |
| app/experience-settings.tsx | Preferências opcionais e primeiros passos |
| app/movement-form.tsx | Registro simplificado e opções avançadas |
| app/period-result.tsx | Resumo do resultado real do período |
| lib/experience.ts | Schema e valores padrão das preferências |
| lib/local-auth.ts | Sessão automática e persistência local das preferências |
| lib/cloud-state.ts | Preferências no estado de nuvem validado |
| app/api/data/route.ts | Preferências D1 e preservação do perfil/plano |
| app/auth-screen.tsx | Redirecionamento após cadastro e prevenção de envio repetido |
| app/supabase-auth-screen.tsx | Continuidade com sessão ou confirmação de e-mail |
| lib/supabase-auth.ts | Cadastro com reaproveitamento da sessão SDK |
| scripts/test-experience.mjs | Preferências, isolamento, integridade e reversão de falha |
| scripts/test-signup-flow.mjs | Sessão de cadastro e continuidade via confirmação |
| scripts/test-local-auth.mjs | Atualização das expectativas de sessão automática |
| scripts/test-api.mjs | Preferências e preservação no Worker/D1 |
| scripts/test-supabase-api.mjs | Preferências e isolamento no Worker/Supabase |
| docs/UPDATE_LOG.md, docs/REFINAMENTO_V16.md | Histórico e relatório desta entrega |
| docs/bussola-v16-claro.jpg | Captura do painel com dados fictícios de teste |

## Validação e resultados

- TypeScript --noEmit: aprovado.
- Build Vinext/Worker: aprovado; rota temporária de QA removida antes do build.
- test-experience: padrão simples, escolaridade opcional sem restrições, persistência local/nuvem, isolamento, preservação financeira, sessão automática e reversão de falha aprovados.
- test-signup-flow: SDK real contra serviço simulado; sessão de cadastro reutilizada sem login adicional, confirmação obrigatória respeitada, sessão pelo link, resgate único e limpeza de token aprovados.
- test-local-auth: cadastro, validações, duplicidade, hash, login, sessão persistente, logout, recuperação, tokens de uso único, credenciais, concorrência e integridade aprovados.
- test-finance, test-catalog e test-explanations: dinheiro/datas, competência versus caixa, classificação, juros, amortização, lucro/margem, custos, descontos, snapshots, vendas vinculadas e explicações aprovados.
- test-cloud-state: mutações, vínculos atômicos, importação inválida rejeitada e preservação do original aprovados.
- test-api: Worker compilado com D1/R2 local; preferências/perfil/plano, isolamento, autorização, datas, limites, origem, fotos e limpeza de conta aprovados.
- test-supabase-api: Worker e SDK reais com Auth/PostgREST/Storage simulados; preferências, isolamento, JWT, revisão concorrente, receitas vinculadas, importação e fotos aprovados.
- test-supabase-auth: SDK real com Auth simulado; login, persistência, refresh, logout, recuperação, link de uso único e atualização de credenciais aprovados.
- Navegador: Configurações em 1100, 768, 390 e 320 px. Seis cartões, sem interseções de retângulos ou conteúdo excedendo largura; opções adicionais abertas em 320 px. Temas claro e escuro inspecionados.
- Navegador: modo detalhado salvo, retorno ao simples, acesso às simulações, formulário de receita/despesa, Escape e restauração de foco verificados.
- Navegador: receita de R$ 50 e despesa de R$ 20 adicionadas à fixture; receita total R$ 1.300, despesa R$ 320, resultado R$ 980 e margem 75,4%. Dados persistiram após navegação/recarregamento do painel.
- Navegador: cadastro inspecionado visualmente, sem criação de conta de produção. Painel claro/escuro, tabela e rolagem inspecionados; largura total da página não excede viewport após correção.
- git diff --check: aprovado.

## Limites da verificação

A prévia HTTP não oferece Web Crypto para o cadastro local; por isso a lógica de sessão foi testada em Node e o painel foi exercitado com fixture isolada. O redirecionamento está implementado no formulário, mas não foi realizado cadastro real pelo navegador de produção. Supabase/e-mail foram testados com serviços simulados, não com entrega SMTP real. As larguras são verificações de navegador, não testes em todos os aparelhos físicos. Não foi realizado estudo de usabilidade com participantes nem auditoria formal de acessibilidade. A rota de QA e seus dados não fazem parte da publicação.
