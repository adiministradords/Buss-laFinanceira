# Bússola Financeira — revisão técnica e financeira

Data: 23/10/2026. Base analisada: versão 6 publicada, commit `dad6c1855b43f8a856623194eedd1bb3b0cc61d8`.

Esta revisão examina código, regras gerenciais, cálculos, persistência e interface. Os achados abaixo foram identificados por leitura do código e testes com dados fictícios. Não houve acesso aos registros financeiros reais dos usuários. Não representa auditoria contábil independente nem teste de invasão completo.

## Problemas encontrados e correções aplicadas

| Prioridade | Problema observado | Efeito prático | Correção simplificada |
| --- | --- | --- | --- |
| Alta | O modo local validava basicamente ID e valor de movimentações/metas; perfil e outros campos tinham validação inferior à API. | Registros com campos ausentes, datas inválidas ou valores incompatíveis podiam chegar aos indicadores. | Esquemas compartilhados de perfil, movimentação e meta. Verificação de UUID, campos, enumerações, inteiros em centavos e limites nos dois caminhos de gravação. |
| Alta | A data era aceita por formato e `Date.parse`, que pode normalizar dias inexistentes. | 30 de fevereiro podia ser tratado como data válida. | Comparação exata com a data normalizada; anos entre 1900 e 2100; testes para fevereiro e ano bissexto. |
| Alta | Era possível liquidar registros com data efetiva futura, ou enviar previsão com data efetiva. A lista de caixa podia mostrar uma liquidação futura que o saldo excluía. | Lista e saldo divergentes; valor ainda não disponível poderia parecer realizado. | Liquidação exige data real até hoje; previsão não aceita data de liquidação; lista de realizados respeita o mesmo corte do saldo. |
| Alta | Entradas e saídas tinham somente tipo/categoria, sem separar operações de capital e financiamento. | Um aporte de R$ 500 somado a uma venda de R$ 100 podia parecer R$ 600 de faturamento. | Campo Natureza: Operacional, Capital ou Financiamento. Faturamento, resultado e gráfico consideram somente operações. O caixa considera todas as naturezas. Juros são separados do principal pela classificação informada. |
| Média | `Math.round(Number(valor) * 100)` era usado sem uma regra comum de entrada. | Valores monetários com precisão não suportada ou formato especial podiam ser interpretados de forma inesperada. | Conversão monetária explícita, com até duas casas decimais e limite por registro de R$ 1 bilhão. Aritmética dos registros em centavos inteiros. |
| Média | Os simuladores mantinham um resultado anterior ao mudar os campos e confiavam demais nos atributos HTML. | O resultado mostrado podia corresponder a hipóteses antigas; chamadas diretas à função não tinham todos os limites. | Resultado invalidado ao editar; validação numérica independente do HTML; limites de prazo/taxa e rejeição de infinito, ausência de valores ou resultado excessivo. |
| Média | O limite de tamanho das requisições dependia do cabeçalho `Content-Length`. | Cabeçalho ausente ou incompatível não assegurava o limite real antes da leitura do conteúdo. | Leitura em fluxo com contagem dos bytes, interrupção e resposta 413. Aplicada ao JSON e aos uploads. |
| Média | Um novo UUID era gerado em cada envio de formulário e o bloqueio usava somente estado visual. | Cliques concorrentes poderiam criar duas movimentações. | UUID estável durante a edição e trava síncrona do envio. Repetição do mesmo ID atualiza o registro, sem duplicar a linha. |
| Média | Uma tela aberta podia ficar desatualizada após mudança de conta em outra aba. | Um formulário antigo poderia ser enviado no contexto de outra conta local. | Sincronização ao receber eventos de armazenamento/foco e conferência do ID esperado antes de salvar. |
| Média | Dados locais eram utilizados diretamente nos cálculos. | Conteúdo inconsistente salvo no navegador podia causar indicador incorreto ou falha de renderização. | Validação também ao carregar. Se há registro inconsistente, a exibição dos indicadores é interrompida com orientação; exportação dos dados originais permanece disponível em Configurações. Nenhum registro inválido é apagado automaticamente. |
| Baixa | A neutralização de fórmulas no CSV considerava apenas o primeiro caractere. | Um prefixo de espaços ou caracteres de controle podia preceder um sinal interpretável por planilhas. | Neutralização considera espaços e marcador Unicode antes de `=`, `+`, `-` e `@`; aspas continuam escapadas. Recomenda-se importar colunas textuais como texto. |
| Funcional | Existiam simuladores, mas não uma calculadora contínua com teclado e memória. | O usuário precisava sair da ferramenta para contas do dia a dia. | Aba Calculadora financeira e rota própria `/calculadora`, com teclado sequencial, memória e cenários financeiros reais. |
| Visual | Vários cartões repetiam superfícies semelhantes e alguns ícones escuros se confundiam com o fundo. | Hierarquia visual pouco variada e leitura menos clara. | Verdes mais profundos, fundos cinza, cantos distintos, pequeno adesivo inclinado, visor de calculadora e ícones menta/oliva/verde-turquesa no modo escuro. |

## Regras financeiras adotadas

- Competência usa a data da operação; caixa usa a data efetiva de pagamento/recebimento. O CFC explica a adoção da competência nos registros contábeis. Esta aplicação oferece um controle gerencial simplificado, sem substituir a escrituração formal.
- Aportes, retiradas e principal de empréstimos não entram no faturamento operacional. A classificação depende do usuário. Juros de empréstimo devem ser registrados separadamente do principal.
- O saldo inicial é a base anterior à primeira movimentação efetiva, e não receita. Alterá-lo modifica o caixa de todos os períodos. É necessário conferir esse valor com os extratos.
- A projeção soma todas as pendências ao saldo atual; inclui vencidos e não promete que o dinheiro será recebido. Não é previsão com um horizonte mensal específico.
- O simulador simples de preço de venda usa margem sobre o preço, não acréscimo sobre custo, e não rateia custos fixos. Na versão 9, o novo simulador de lucro por item inclui rateio fixo unitário informado, custos detalhados, tributos, taxas e desconto. No ponto de equilíbrio, os tributos devem compor o gasto variável informado.
- Juros compostos: `VF = VP × (1 + i)^n`. Parcelas fixas (Price): `PMT = VP × i / [1 − (1 + i)^−n]`, com tratamento separado de taxa zero. Taxas anuais e mensais são convertidas por capitalização composta.
- Parcelas consideram a primeira prestação após um mês, sem entrada no valor financiado, carência, seguro, impostos ou tarifas. Não representam o Custo Efetivo Total. Pode haver ajuste de centavos na última parcela.

## Nova calculadora

- Teclas numéricas, decimal, sinal, percentual, exclusão de dígito e limpar.
- Memória MC, MR, M+ e M−.
- Operações na ordem digitada, sem interpretação de código nem `eval`.
- Até 12 algarismos no teclado. Resultados limitados a magnitude de 1 trilhão, com erro explícito em divisão por zero ou valor não finito.
- Cenários de juros compostos, parcelas fixas e taxas equivalentes.
- Prazo inteiro de 1 a 1.200 meses; capital de até R$ 1 bilhão; taxa mensal de 0% a 100% nos cenários de capitalização e parcelas.
- Histórico em memória com os últimos 12 cálculos, descartado ao fechar a aba. Não gera lançamentos financeiros.

## Evidência de validação

- `scripts/test-finance.mjs`: datas reais, dinheiro em centavos, competência versus caixa, exclusão de capital/financiamento do resultado, juros compostos, Price, taxa zero, equivalência de taxas, limites, percentual, memória e divisão por zero.
- `scripts/test-local-auth.mjs`: cadastro, senha com hash, login, separação de perfis, recuperação, sessão e recusa de dados inválidos/conta diferente.
- `scripts/test-api.mjs`: autenticação, propriedade dos registros, repetição do mesmo ID, origem das requisições, datas/valores inválidos, limites de corpo, fotos privadas, substituição e limpeza de conta. Executado localmente com D1/R2 emulados e dados fictícios.
- TypeScript e compilação de produção.
- Conferência visual da calculadora nos temas claro/escuro, em desktop e larguras de celular/tablet. Testes de percentual, juros compostos e invalidação do resultado ao editar campos.
- Dois estudos editáveis no Figma, com 46 camadas de texto por tema. Arquivo: https://www.figma.com/design/aBtgTs2XoQ9BuhQR0LdIQU (quadros Calculadora financeira / Claro e / Escuro).

## Limitações e riscos que permanecem

1. **Autenticação local é demonstração.** A pessoa que controla o navegador pode alterar o armazenamento e a recuperação local. Validação no cliente não impede essa alteração. O modo local não deve proteger dados reais sensíveis; o acesso original com ChatGPT mantém verificação no servidor.
2. Registros antigos sem natureza são interpretados como operacionais para manter compatibilidade. Aportes e empréstimos antigos precisam ser reclassificados manualmente. Sem evidência documental, não é correto adivinhar a natureza.
3. Não há escrituração por partidas dobradas, conciliação bancária, estoque/CMV, depreciação, obrigações fiscais, amortização detalhada, pagamentos parciais ou trilha imutável de auditoria. O resultado permanece simplificado.
4. A validação não comprova a veracidade econômica de uma venda, despesa ou data. O usuário deve conferir comprovantes e extratos.
5. Edições simultâneas ainda usam a última gravação. O bloqueio reduz duplicidade de envio do formulário, mas não substitui controle de versões entre dispositivos.
6. O saldo inicial não tem histórico de conciliação. Fotos locais e registros não sincronizam entre navegadores.
7. Não foi realizada homologação em relógios físicos, todos os navegadores, teste de carga ou auditoria externa de segurança. Não há promessa de eliminação de todas as vulnerabilidades.

## Referências primárias

- CFC — Regime de Caixa e de Competência: https://cfc.org.br/tecnica/perguntas-frequentes/regime-de-caixa-e-de-competencia/
- Banco Central — metodologia do financiamento com prestações fixas: https://www.bcb.gov.br/pec/calculo/calc_financiamento/metodologia.asp?frame=1
- Banco Central — Calculadora do Cidadão, financiamento: https://www3.bcb.gov.br/CALCIDADAO/publico/exibirFormFinanciamentoPrestacoesFixas.do?method=exibirFormFinanciamentoPrestacoesFixas

## Complemento da versão 9 · 27/10/2026

O catálogo e a análise por produto agora registram custos unitários e preservam a composição em cada venda. Isso não equivale a controle de estoque nem apuração contábil de CMV. A receita vinculada é atualizada junto com a venda, impedindo sua edição avulsa. Custos não geram despesas automáticas para evitar duplicar compras já lançadas.

A API aceita somente o identificador do produto e os dados da venda, recuperando os custos da própria conta no servidor. São rejeitados itens de outra conta, novas vendas de itens arquivados, colisões com movimentações comuns, custos repetidos e totais fora do limite. O carregamento valida também a coerência financeira das vendas.

Os novos testes estão em `scripts/test-catalog.mjs` e nos cenários adicionais de `scripts/test-api.mjs`. O mapa de cobertura e pendências do portfólio está em `ALINHAMENTO_PORTFOLIO.md`.
