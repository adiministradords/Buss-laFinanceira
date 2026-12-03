# Versão 16 — Design, usabilidade e continuidade do cadastro

- Tema unificado conforme referência, logo original e modos claro/escuro preservados.
- Modo Simples padrão; modo Detalhado livre; preferências opcionais e orientação inicial.
- Registro de receitas/despesas reduzido, opções avançadas preservadas e resumo real do período.
- Configurações com grade própria e cartões sem sobreposição; correção da rolagem da tabela.
- Sessão automática no cadastro local; Supabase reaproveita sessão e respeita confirmação de e-mail.
- Testes de integridade, autenticação, API e responsividade aprovados. Supabase permanece sem ativação; envio real de e-mail não validado.
- Relatório completo: [REFINAMENTO_V16.md](REFINAMENTO_V16.md).

# Versão 15 — Design sobre a versão 14

- Interface em verde-escuro, sálvia e marfim, mantendo a logo original.
- Seis entradas na navegação principal. Produtos/vendas e fluxo de caixa permanecem nas abas de Lançamentos; calculadora financeira em Calculadora de lucro; ajuda em Configurações. IDs e atalhos anteriores preservados.
- Cards neutros, tipografia legível, gráficos discretos, campos neutros e destaque vermelho de despesas.
- Login com painel de marca no computador e disposição adaptada no celular.
- Banner inicial substituído por orientação para o primeiro lançamento quando não existem registros. A ação de adicionar lançamento permanece no resumo.
- Temas claro e escuro mantidos. Dados, autenticação, cálculos, exportação, explicações e regras de acesso não foram alterados.
- Alterações: app/platform.tsx, app/layout.tsx, app/reference-design.css.
- Verificação: TypeScript; testes financeiros, catálogo, contas locais e explicações; inspeção visual desktop e viewport móvel de 380 px; filtros e abertura do formulário de edição em fixture isolada. Fixture removida antes da publicação. Não houve cadastro nem exclusão de dados de produção.

## Versão 14 — 28/10/2026

- Calendário único com dia, mês e ano para visão geral, filtros por período, movimentações, vendas e metas. O armazenamento permanece AAAA-MM-DD e os relatórios continuam mensais.
- Removidos o indicador de negócio/página e o plano do cabeçalho. Produtos e vendas permanecem no menu lateral, com as duas abas existentes.
- Seção Meu plano em Configurações lê Gratuito ou Plus do cadastro persistido. Contas anteriores recebem Gratuito; nenhuma cobrança ou limitação de recurso foi criada.
- Supabase: profiles.plan com padrão gratuito e restrição gratuito/plus; leitura própria mantida por RLS e atualização do plano não concedida ao usuário. Plano também persistido nos modos local e ChatGPT/D1, sem alteração pelo formulário de perfil.
- Explicação recolhível, fechada inicialmente, para indicadores, caixa, totais, gráficos, metas, produtos, vendas, comparações, simuladores e calculadora/histórico. Usa valores correspondentes ao resultado e exemplos simples; edição dos campos invalida os resultados antigos como antes.
- Validação: TypeScript, cálculos, catálogo, autenticação local, PostgreSQL/RLS, explicações e APIs D1/Supabase (esta última com serviço simulado), incluindo proteção/preservação do plano. Prévia do componente real em desktop/celular, abertura e fechamento, valores atualizados e menu sem transbordamento horizontal.
- Autenticação Supabase continua com a ativação de produção desabilitada, conforme configuração anterior; esta atualização não altera o provedor de login.

## Versão 13 — 27/10/2026

- Campos de texto, e-mail, senha, número, data, busca, seletores e áreas de texto usam bordas neutras em ambos os temas; foco neutro para teclado e erros preservados.
- Removido o bloco de negócio/usuário do menu lateral e seus estilos exclusivos. Navegação próxima da marca, sem espaço reservado ao bloco.
- Removida a faixa de demonstração local e seu botão, componente auxiliar e estilos exclusivos.
- Configurações mantém edição do perfil, negócio, foto, e-mail/senha e saída da conta. Armazenamento e autenticação permanecem iguais.
- Verificação: TypeScript e build; componente real em prévia isolada sem sessão, foco do calendário neutro, menu de celular com 844px de altura e conteúdo sem rolagem interna; formulário de perfil e saída presentes.

# Update log — Bússola Financeira

## Versão 12 · 27/10/2026 — perfil centralizado nas Configurações

- Cabeçalho simplificado para um único avatar circular, mantendo os tamanhos anteriores (38 px no computador e 34 px no celular) e a área de toque de 44 px.
- Nome, texto secundário e seta removidos do controle superior. Clique na foto abre diretamente as Configurações; não abre menu nem editor sobre outra tela.
- Atalhos de configuração do perfil e do saldo inicial passam pela tela de Configurações. Edição de nome, foto e dados do negócio permanece nessa tela.
- Incluída edição de e-mail e senha nas Configurações para contas locais e Supabase, com confirmação da senha atual, validação da nova senha, estados de carregamento e mensagens de erro/sucesso.
- Atualização local preserva o identificador e os registros financeiros, usa PBKDF2 com novo salt na troca de senha, verifica mudanças de sessão durante o processamento e invalida links de recuperação antigos. Não grava senhas em texto puro.
- Modo Supabase usa o cliente oficial, reautentica antes de atualizar as credenciais e mantém o endereço confirmado enquanto a mudança de e-mail estiver pendente. Não altera a configuração de ativação, RLS ou banco. Contas ChatGPT mantêm suas credenciais no provedor.
- Logout mantido no cabeçalho e no cartão Acesso e segurança das Configurações.
- Removidos estilos exclusivos do antigo bloco de usuário. Nenhum estilo de avatar, tema, navegação ou cálculo foi redesenhado.
- Testes de credenciais locais e do SDK com serviço Auth simulado aprovados, incluindo senha incorreta, e-mail indisponível, preservação de dados, troca de sessão e confirmação pendente. Conferência visual dos componentes reais em computador e largura de celular, sem contas nem dados reais.

## Versão 11 · 27/10/2026 — calendário e fluxo de acesso

- Visão Geral usa o mesmo seletor nativo de dia, mês e ano dos registros financeiros, extraído para `DateInput`. A data escolhida mantém o filtro mensal dos indicadores, das movimentações e do gráfico.
- Campos de login, cadastro e recuperação mantêm a borda neutra, sem o contorno e o brilho verdes. Avisos de validação e foco dos demais campos e botões foram preservados.
- Página de apresentação “Conheça a plataforma”, links de acesso, item lateral e estilos exclusivos removidos. Endereços antigos de `/sobre` encaminham diretamente ao login.
- Termos e privacidade preservados em `/termos-e-privacidade`, com links atualizados no cadastro e no rodapé.
- Layout geral, temas, autenticação, cálculos e armazenamento mantidos. A configuração de ativação do Supabase não foi alterada.
- Verificação: TypeScript, build de produção e testes existentes de regras financeiras e autenticação aprovados; conferência no navegador dos sete campos e dos novos links/redirecionamentos.

## Versão 10 · 27/10/2026 — integração com Supabase

- Instalado e fixado o cliente oficial `@supabase/supabase-js` 2.118.0, com configuração central por variáveis de ambiente e rejeição de chaves privilegiadas antes de exposição ao navegador.
- Implementados cadastro, login, logout, persistência/renovação de sessão e proteção do painel para o modo Supabase, preservando a estrutura e o estilo das telas.
- Recuperação por e-mail, página de nova senha, confirmação, evento `PASSWORD_RECOVERY`, PKCE, templates em português e tratamento de link inválido/expirado/usado.
- Criadas no projeto `BússulaFinanceira` as tabelas `profiles` e `bussola_state`, o gatilho automático, RLS por usuário e função transacional com revisão para acesso entre dispositivos.
- Fotos em bucket Supabase privado, mantendo o editor existente. API verifica a sessão no servidor, sem cliente administrativo.
- Migração local com conta de mesmo e-mail confirmado, verificação local da senha antiga, backup, cópia sem senhas/hashes e preservação dos originais. Destino preenchido é recusado e repetição não duplica dados.
- Exportação privada disponível mesmo para recuperar um registro em nuvem inconsistente.
- Acesso antigo com ChatGPT e dados anteriores preservados. O painel apaga dados financeiros e a foto, sem excluir a conta Auth.
- Testes automatizados com SDK real e serviços simulados, políticas em PostgreSQL local e testes transacionais de RLS no projeto real. Testes reais revertidos, sem usuários fictícios remanescentes; advisories de segurança e desempenho sem apontamentos.
- Entregues SQL completo, verificação, templates, código comentado e guia de configuração/homologação em `INTEGRACAO_SUPABASE.md`.
- URL e chave pública configuradas no ambiente. **Ativação pública do Supabase pendente das URLs de retorno, confirmação, templates, SMTP e homologação de e-mail**; acesso anterior continua disponível até essa etapa.
- Nenhuma alteração de CSS ou redesenho de layout.


## Versão 9 · 27/10/2026 — alinhamento ao portfólio

- Nova aba **Produtos e vendas**, com cadastro de produtos e serviços, unidade, preço, materiais, mão de obra, embalagem, frete, outros custos diretos, rateio fixo, tributos e taxas.
- Simulador de lucro estimado e margem a partir do preço praticado, quantidade e desconto; demonstrativo do cálculo, alerta de prejuízo e referência de preço mínimo e preço para a margem desejada.
- Comparação de até três cenários na sessão, sem criar lançamentos financeiros.
- Registro e edição de vendas recebidas ou pendentes. Cada venda cria uma única receita vinculada em Finanças, com o mesmo identificador. A edição atualiza essa receita; a exclusão remove ambas.
- Custos preservados por venda: alterar ou arquivar o cadastro não recalcula o histórico. Itens arquivados não aceitam novas vendas.
- Ranking mensal de produtos e serviços por lucro estimado, com quantidade, receita e margem ponderada; disponível também em Relatórios.
- Custos da análise não geram despesas automáticas. A interface explica como registrar pagamentos e taxas retidas sem duplicar gastos ou somar resultados incompatíveis.
- Central **Ajuda e feedback**, perguntas frequentes, registro por conta, protocolo e download da mensagem. No modo local, o registro permanece no navegador; no acesso ChatGPT, fica no banco do projeto. Atendimento humano ainda em implantação.
- Premium apresentado como proposta de **R$ 29,90 a R$ 39,90/mês**, conforme o portfólio, sem ativar cobrança.
- Escopo atual e etapas futuras explicitados na apresentação. Acesso com ChatGPT e armazenamento em nuvem mais visíveis; cadastro local continua demonstrativo e separado.
- Resultado geral identificado como **resultado simplificado**. Lucro por item permanece estimado, sem promessa de apuração contábil definitiva.
- Novos formulários e tabelas adaptados a celular, mantidos menu sem rolagem interna, cabeçalho fixo, barra personalizada e os dois temas. Navegação da ajuda e ações de receitas vinculadas revisadas.
- Migração aditiva de produtos, vendas e feedback; dados e chaves anteriores preservados. Aulas permanecem removidas.
- Validação compartilhada de valores, datas, custos repetidos, volume, descontos e limites; separação por usuário, proteção de receitas vinculadas e gravação conjunta da venda/receita.
- Testes financeiros, cadastro local, catálogo e API aprovados com dados fictícios; TypeScript, build de produção e conferência visual de desktop, celular (390 × 650) e paisagem (768 × 340).


## Versão 8 · 27/10/2026

- Menu lateral sem barra de rolagem e sem rolagem interna.
- Logo, perfil, links e espaçamentos compactados para caber na altura disponível.
- Itens auxiliares reduzidos em telas baixas; navegação em duas colunas no modo paisagem baixo.
- Cabeçalho com botão de sair permanece no topo durante a rolagem.
- Barra de rolagem personalizada, com trilho e indicador arredondado nos tons do tema; suporte aos temas claro e escuro.
- Conferência visual em 1100 × 650, 390 × 650 e 768 × 340; cabeçalho verificado após rolar até o final.

## Versão 7 · 23/10/2026

### Adições
- Aba **Calculadora financeira** no painel.
- Página independente **/calculadora**, com opção de abertura em outra aba.
- Teclado sequencial, memória, percentual e histórico de 12 cálculos.
- Juros compostos, parcelas fixas e taxas equivalentes.
- Campo de natureza operacional, capital ou financiamento nas movimentações.
- Relatório da revisão técnica e financeira em `AUDITORIA_E_CORRECOES.md`.
- Testes de regressão financeira e da API.

### Correções
- Validação compartilhada entre modo local e servidor.
- Recusa de datas inexistentes, liquidação futura, previsão com data efetiva e valores incompatíveis.
- Separação de aportes e principal de empréstimos dos indicadores operacionais.
- Resultado dos simuladores limpo ao editar as hipóteses.
- Limites numéricos e tratamento explícito de erros matemáticos.
- Limite real dos corpos JSON e uploads por contagem de bytes.
- UUID estável e trava de envio para reduzir duplicidades.
- Proteção contra gravação no contexto de conta local diferente da tela aberta.
- Validação de dados carregados e manutenção da exportação original em caso de inconsistência.
- Reforço da exportação CSV e remoção da consulta de progresso das aulas.

### Interface
- Revisão com dois quadros editáveis no Figma.
- Verdes mais escuros e vivos, fundos cinza e assimetrias discretas.
- Contraste suave entre ícones no modo escuro.
- Calculadora com visor, teclas físicas e pequena etiqueta inclinada.

### Compatibilidade
- Dados anteriores preservados; sem apagar ou recriar o banco.
- Movimentações antigas sem natureza continuam operacionais até revisão manual.
- Cadastro e recuperação locais continuam demonstrativos. A calculadora já funciona na versão publicada sem depender de login.

### Validação
- Testes financeiros, autenticação local e API aprovados com dados fictícios.
- TypeScript e build de produção aprovados.
- Conferência visual em desktop, celular e tablet; claro e escuro.
