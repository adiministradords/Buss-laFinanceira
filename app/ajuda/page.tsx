import Brand from '../brand';
import Mascot from '../mascot';
import SupportCenter from '../support-center';
export default function Help(){return <div className="calculator-page"><header><Brand/><a className="button outline" href="/dashboard">Acessar painel</a></header><main><div className="page-heading"><div><p className="eyebrow">BÚSSOLA FINANCEIRA</p><h1>Ajuda e feedback.</h1><p>Respostas sobre cálculos, vendas e seus dados.</p></div><Mascot gesture="joinha"/></div><SupportCenter/></main></div>}
