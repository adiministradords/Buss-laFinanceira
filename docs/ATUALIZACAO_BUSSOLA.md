# Bússola Financeira — atualização de 22/10/2026

- Identidade: nome Bússola Financeira, logotipo original, favicon e títulos atualizados.
- Acesso: mantidas as telas de entrada, cadastro e recuperação de senha, com usuários locais para demonstração.
- Responsividade: menu recolhível, formulários e cartões em uma coluna, tabelas adaptadas e resumo de consulta para telas de até 300 px. Verificação visual em navegador nas larguras de 180, 390, 520 e 1348 px. Não houve teste em relógio físico.
- Fotos: seleção de JPG, PNG e WebP de até 5 MB, prévia circular, zoom, enquadramento horizontal e vertical, gravação, substituição, remoção e iniciais como alternativa.
- Persistência: contas locais guardam fotos no IndexedDB deste navegador. Contas autenticadas pelo ChatGPT usam armazenamento privado no servidor, separado por usuário. O modo local não sincroniza dispositivos.
- Compatibilidade: preservadas as chaves dos dados existentes; migração aditiva para referências de fotos, sem apagar registros anteriores.
- Validação: TypeScript, build e testes de cadastro, login, recuperação e separação de dados locais aprovados. Testes de API de fotos verificam autenticação, origem, formato, tamanho, isolamento e remoção.

## Como experimentar
Crie uma conta de demonstração, entre no painel e abra seu perfil ou Configurações → Editar foto de perfil. Escolha uma imagem, ajuste o corte e clique em Salvar foto.

A recuperação de senha local gera o link na própria tela, sem envio de e-mail. Os dados locais são apagados ao limpar o armazenamento do navegador.

## Refinamento visual — 22/10/2026
- Aplicada a paleta creme, sálvia, pêssego e lavanda dos arquivos enviados, com tema escuro verde-grafite.
- Logo original em destaque no menu, entrada e painel.
- Detalhes intencionais: cantos assimétricos, órbitas irregulares, sublinhado orgânico, anotação inclinada e pequeno detalhe de fita nos cartões.
- Tema compartilhado entre apresentação, acesso e painel; preferência manual persistida, com preferência do sistema como padrão.
- Quiz removido da interface, conteúdo e validação do servidor. As aulas e exemplos permanecem, com conclusão por leitura.
- Mantidos cadastros locais, fotos, movimentações, metas, simuladores e dados existentes.
- Conferência visual em desktop e celular de 390 px, nos temas claro e escuro. Páginas temporárias de verificação removidas antes da publicação.

## Foco financeiro — 22/10/2026
- Removidas todas as aulas, conteúdos, progresso, menu de aprendizagem e chamadas correspondentes na apresentação e no painel compacto.
- Removida a operação de concluir aulas no servidor e no armazenamento local. Registros históricos não foram apagados.
- Novos atalhos para calculadoras, projeção de caixa e metas.
- Fundos brancos substituídos por cinza suave; seções alternam entre floresta, oliva, sálvia, menta e eucalipto, com contrastes e formas diferentes.
- Conferidos visualmente os temas claro/escuro e o acesso à calculadora de preço de venda.

## Cores mais vivas — 23/10/2026
- Aumentada a saturação dos verdes: esmeralda nos destaques, lima nos botões do banner, menta nos indicadores e verde-turquesa no resultado mensal.
- Temas claro e escuro atualizados, preservando os fundos cinza suaves e os textos com contraste.

## Versão 7 — revisão técnica, financeira e calculadora
Consulte `AUDITORIA_E_CORRECOES.md` para os achados, correções e limitações, e `UPDATE_LOG.md` para a lista de alterações desta entrega.

## Versão 9 — alinhamento ao portfólio · 27/10/2026

Foram adicionados catálogo de produtos e serviços, custos detalhados, vendas com receita única vinculada, histórico de custos, simulador de lucro/margem/desconto e comparação de três cenários. Produtos e Relatórios mostram o retorno mensal por item com margem ponderada.

A central Ajuda e feedback guarda mensagens com protocolo e download, indicando se estão no navegador ou na conta em nuvem. O Premium exibe a proposta de R$ 29,90 a R$ 39,90/mês; assinatura e atendimento humano continuam em implantação. A apresentação explica o que já funciona e o que é etapa futura.

O cálculo é gerencial e estimado. Os custos da venda não criam despesas automaticamente; pagamentos e taxas precisam ser registrados em Finanças. Foram mantidos a identidade visual, as três telas de acesso, a calculadora em aba própria, o cabeçalho fixo e o menu sem rolagem interna. Aulas continuam removidas.

Consulte `ALINHAMENTO_PORTFOLIO.md` para o mapa dos requisitos e as regras financeiras, e `UPDATE_LOG.md` para a relação completa de mudanças.

## Versão 10 — Supabase · 27/10/2026

Implementada integração de autenticação, dados e fotos com Supabase, mantendo as classes e o visual existentes. O projeto foi identificado e recebeu a migração de perfis, registros privados, RLS e gatilho. Testes de isolamento foram executados no banco real e revertidos sem deixar dados de teste; advisories sem apontamentos.

A ativação de produção está desligada até concluir URLs e e-mails no painel Supabase. URL e chave pública já estão configuradas; a mudança de provedor ocorrerá ao ligar `SUPABASE_ENABLED`. Consulte `INTEGRACAO_SUPABASE.md`, `CODIGO_SUPABASE.md` e `supabase/schema.sql` para código, SQL, configuração manual e checklist de homologação. O acesso antigo permanece disponível nesse intervalo.
