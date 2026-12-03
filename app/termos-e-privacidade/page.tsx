import { serverAuthConfig } from '../../lib/supabase-server';
import Brand from '../brand';
import { AccessTitle } from '../access-layout';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Termos e privacidade — Bússola Financeira' };

export default function TermsAndPrivacy() {
  let cloud = false;
  try {
    cloud = serverAuthConfig().provider === 'supabase';
  } catch {
    // The policy remains accessible if authentication configuration fails.
  }

  return (
    <div className="auth-page legal-page">
      <header className="auth-header">
        <Brand />
        <a className="auth-about" href="/login">Voltar para o login</a>
      </header>
      <main className="auth-main">
        <article className="auth-card">
          <AccessTitle>Termos e privacidade</AccessTitle>
          <p className="auth-subtitle">Última atualização em <time dateTime="2026-12-01">1º de dezembro de 2026</time>.</p>
          <nav className="legal-index" aria-label="Nesta página">
            <a href="#termos">Termos de Uso</a>
            <a href="#privacidade">Política de Privacidade</a>
          </nav>

          <section className="legal-section" id="termos" aria-labelledby="legal-terms-title">
            <h2 id="legal-terms-title">Termos de Uso</h2>

            <h3>1. Para que serve a Bússola</h3>
            <p>A Bússola Financeira ajuda microempreendedores a organizar receitas e despesas, acompanhar vendas, planejar metas e simular custos, preços e margens. A versão atual permite registrar e consultar informações. Ela não movimenta dinheiro, não se conecta a contas bancárias e não processa cobranças.</p>

            <h3>2. Como interpretar os resultados</h3>
            <p>Os relatórios e simuladores usam os valores, datas, custos e taxas informados por você. Uma despesa omitida ou uma taxa desatualizada pode alterar a margem ou a projeção. Confira os lançamentos com seus comprovantes e valide decisões contábeis, fiscais ou de crédito com um profissional habilitado. Os resultados são estimativas gerenciais, sem certificação oficial.</p>

            <h3>3. Uso da conta e dos registros</h3>
            <p>Use um endereço de e-mail ao qual você tenha acesso, mantenha sua senha em sigilo e saia da conta em dispositivos compartilhados. Registre somente informações que você tenha autorização para usar. Descreva os lançamentos com o mínimo de dados necessário e evite incluir CPF, números de cartão, dados bancários ou informações pessoais de clientes e fornecedores.</p>
            <p>Use a plataforma de forma lícita. É proibido tentar acessar dados de outra conta, tentar contornar controles de acesso ou interferir no funcionamento do serviço.</p>

            <h3>4. Disponibilidade, cópias e suporte</h3>
            <p>A plataforma está em evolução e pode passar por manutenção ou alterações de recursos. Use a exportação em Configurações para guardar cópias dos seus registros. Se encontrar um erro ou precisar de ajuda, consulte <a href="/ajuda">Ajuda e feedback</a>. O formulário do painel registra a mensagem conforme o modo de acesso. O atendimento humano está em implantação.</p>
          </section>

          <section className="legal-section" id="privacidade" aria-labelledby="legal-privacy-title">
            <h2 id="legal-privacy-title">Política de Privacidade</h2>
            <p>{cloud
              ? 'O cadastro atual usa uma conta por e-mail na nuvem. Os dados de demonstração e as contas antigas do ChatGPT seguem os fluxos descritos abaixo.'
              : 'O cadastro atual funciona em modo de demonstração no navegador. Os fluxos de conta por e-mail na nuvem e de acesso antigo pelo ChatGPT têm tratamento separado.'}</p>

            <h3>1. Dados usados e para quê</h3>
            <ul>
              <li><strong>Conta e acesso.</strong> Nome de usuário e e-mail identificam a conta. Na nuvem, o Supabase Auth valida as credenciais, envia mensagens de confirmação e recuperação e mantém a sessão no navegador. A Bússola não guarda sua senha no banco de registros financeiros.</li>
              <li><strong>Perfil e dados do negócio.</strong> A foto é opcional. Perfil, preferências, lançamentos, produtos, vendas e metas são usados para personalizar o painel e gerar relatórios e estimativas.</li>
              <li><strong>Solicitações de ajuda.</strong> O assunto, a mensagem e a data ficam associados ao protocolo. No modo em nuvem, a solicitação fica registrada no projeto. Na demonstração, a mensagem fica no navegador e pode ser baixada por você.</li>
            </ul>

            <h3>2. Onde os dados ficam</h3>
            <ul>
              <li><strong>Conta por e-mail.</strong> Usamos o Supabase para autenticação, banco de dados e armazenamento da foto. As regras de acesso vinculam registros e fotos à conta autenticada. Quem tiver acesso a uma sessão aberta poderá usar o painel daquela conta.</li>
              <li><strong>Demonstração local.</strong> O cadastro, o verificador de senha, os registros e a foto ficam no navegador. A recuperação usa um link local de teste, sem envio de e-mail. Limpar os dados do navegador pode apagar esses registros. Use dados fictícios nesse modo.</li>
              <li><strong>Conta anterior do ChatGPT.</strong> Os registros ficam no banco da aplicação e são acessados pela conta ChatGPT vinculada. O novo cadastro por e-mail é separado. <a href="/conta-original">Acessar registros anteriores da conta ChatGPT</a>.</li>
            </ul>

            <h3>3. Sessão e importação</h3>
            <p>O armazenamento do navegador mantém a sessão e guarda a preferência de tema. Use a opção de sair ao terminar em um dispositivo compartilhado. A importação da demonstração para a nuvem ocorre após sua confirmação e exige uma conta em nuvem com o mesmo e-mail confirmado. Senhas não fazem parte da importação, e a ferramenta recusa a importação quando já há registros na conta de destino.</p>

            <h3>4. Exportação, exclusão e permanência</h3>
            <p>Em Configurações, selecione <strong>Exportar meus dados</strong> para baixar os registros da conta ou <strong>Excluir meus dados da Bússola Financeira</strong> para removê-los. Guarde os arquivos exportados em um local seguro, pois eles podem conter informações do negócio. Na nuvem, excluir os dados pelo painel mantém a conta de autenticação por e-mail. A foto também pode ser removida separadamente no perfil.</p>
            <p>Os registros salvos ficam disponíveis para uso contínuo até que sejam removidos. Uma cópia já baixada fica sob seu controle. A remoção pelo painel não informa o prazo de eliminação de eventuais cópias de segurança do provedor.</p>

            <h3>5. Seus direitos e como fazer uma solicitação</h3>
            <p>A LGPD prevê, entre outros direitos, confirmação e acesso aos dados pessoais, correção, informação sobre compartilhamento e, quando aplicável, anonimização, bloqueio, eliminação e portabilidade. Veja a <a href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados-1/direito-dos-titulares">orientação da Autoridade Nacional de Proteção de Dados (ANPD)</a>.</p>
            <p>Se tiver acesso ao painel, registre sua solicitação em <strong>Configurações → Ajuda e feedback</strong> e guarde o protocolo. Informe o pedido sem incluir senha, documentos ou dados bancários. Mensagens salvas na demonstração ficam apenas no dispositivo. A Bússola ainda não divulga um canal direto para pedidos de privacidade de quem não consegue acessar a conta.</p>
          </section>

          <div className="auth-card-footer">
            <a href="/cadastro">Voltar para o cadastro</a>
            <a href="/login">Entrar</a>
          </div>
        </article>
      </main>
    </div>
  );
}
