# Bússola Financeira — alinhamento ao portfólio

Atualização: versão 9, 27/10/2026. Referência: portfólio de 15 páginas fornecido pelo usuário e decisões posteriores no chat. O PDF original não foi alterado. Esta atualização aproxima o sistema do produto proposto e distingue funcionalidades disponíveis de serviços ainda planejados.

| Ponto do projeto | Situação na versão 9 | Onde conferir |
| --- | --- | --- |
| Calculadora prática para quem empreende | Disponível | Calculadora financeira no painel e página /calculadora |
| Formação do custo de produtos e serviços | Disponível | Produtos e vendas: custos por unidade, rateio fixo, tributos e taxas |
| Lucro e margem a partir do preço praticado | Disponível como estimativa gerencial | Simuladores: preço, quantidade, desconto, custos e margem |
| Comparação de alternativas | Disponível | Até três cenários na sessão; não cria registros |
| Análise do retorno por produto/serviço | Disponível | Ranking mensal em Produtos e vendas e Relatórios |
| Registro financeiro e acompanhamento | Disponível | Vendas geram receitas vinculadas, com competência, vencimento e recebimento; caixa, metas e relatórios mantidos |
| Identidade Bússola Financeira e temas | Mantida | Logo original, verdes, superfícies cinza, assimetrias e claro/escuro |
| Três telas de acesso | Mantidas | Entrada, cadastro e recuperação locais de demonstração |
| Persistência por usuário | Disponível em dois modos distintos | Demonstração no navegador; acesso com ChatGPT no banco do site, com verificação no servidor; não há sincronização entre os modos |
| Ajuda, sugestões e problemas | Registro disponível; atendimento humano pendente | Ajuda e feedback, protocolo, histórico e download; sem contato oficial inventado ou promessa de resposta |
| Premium entre R$ 29,90 e R$ 39,90/mês | Proposta comercial alinhada | Apresentação; assinatura e cobrança ainda não implementadas |
| Conteúdo educacional | Removido por decisão expressa do usuário | Aulas e quiz não fazem parte do escopo atual |
| Lucro contábil efetivo, integração bancária/fiscal e operação comercial completa | Fora do MVP atual | Etapas futuras explicitadas na apresentação |

## Regras da análise por venda

1. Receita bruta = preço unitário × quantidade.
2. Receita após desconto = receita bruta − desconto arredondado em centavos.
3. Tributos e taxas = percentuais informados sobre a receita após desconto, arredondados em centavos.
4. Margem de contribuição em reais = receita após desconto − custos diretos − tributos − taxas.
5. Lucro estimado = margem de contribuição − rateio fixo informado por unidade × quantidade.
6. Margem percentual = lucro estimado ÷ receita após desconto × 100. Sem receita, a margem não é definida.
7. Preço de referência sem desconto = (custos diretos unitários + rateio fixo unitário) ÷ (1 − tributos − taxas − margem desejada). A referência é arredondada para cima em centavos e a soma dos percentuais deve ser menor que 100%.
8. No ranking, a margem considera o lucro total dividido pela receita total, em vez da média simples dos percentuais. Inclui vendas do mês de competência, mesmo pendentes.

O rateio depende do volume previsto e deve ser revisto quando esse volume muda. As alíquotas são fornecidas pelo usuário; não há enquadramento tributário automático. Custos omitidos, depreciação, perdas, devoluções e ajustes contábeis podem alterar o resultado.

## Receita única e histórico

Uma venda guarda uma cópia dos custos do item no momento do registro. Edições futuras do cadastro não alteram vendas anteriores. O preço, quantidade, desconto e recebimento de uma venda podem ser corrigidos mantendo seus custos originais. Para trocar o item, exclua a venda e registre outra.

A venda e sua receita usam o mesmo UUID. Repetir uma gravação com esse ID atualiza a operação; não cria uma segunda receita. No servidor, venda e receita são gravadas em um lote transacional; no modo local, integram a mesma gravação do estado. Receitas vinculadas só são gerenciadas pela venda. Não registre manualmente uma receita que já veio desse fluxo.

Os custos da análise não criam despesas de caixa automaticamente: uma compra de material já lançada não deve ser repetida a cada venda. Registre pagamentos, competências e taxas retidas em Finanças para que o resultado simplificado e o caixa reflitam os registros efetivos. Não some o lucro do ranking ao resultado do painel. Estoque e CMV contábil não são apurados por essa função.

## Limites e etapas pendentes

- A autenticação local e a recuperação na própria tela continuam sendo demonstrações, conforme solicitado. O modo local pode ser alterado por quem controla o navegador e não substitui autorização no servidor.
- O acesso com ChatGPT mantém a identidade verificada no servidor e os dados por usuário no banco do site. Não foi criada uma migração automática entre demonstração local e conta em nuvem.
- O feedback é um registro persistido na conta, com protocolo e download. Não há envio de e-mail/WhatsApp, destinatário oficial definido ou prazo de atendimento humano.
- Premium é proposta de preço. Não há checkout, assinatura ativa nem cobrança.
- Permanecem ausentes escrituração por partidas dobradas, estoque/CMV, conciliação automática, apuração fiscal e lucro contábil definitivo. A expressão adequada é lucro estimado por venda ou resultado simplificado do controle financeiro.
- As aulas permanecem removidas por decisão posterior ao portfólio.

## Validação

Testes automatizados de cálculos, limites, margem ponderada, preservação dos custos, arquivamento, receita sem duplicidade, bloqueio de edição avulsa da receita e isolamento de feedback. API testada com autenticação, propriedade dos registros, gravação e exclusão conjunta, contas separadas e dados fictícios em banco emulado. TypeScript e build de produção aprovados. Interface conferida em desktop, celular e baixa altura, nos temas claro e escuro.
