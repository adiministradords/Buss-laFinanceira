import Brand from '../brand';
import Mascot from '../mascot';
import FinancialCalculator from '../financial-calculator';
export default function CalculatorPage(){return <div className="calculator-page"><header><Brand/><a className="button outline" href="/dashboard">Voltar ao painel</a></header><main><div className="page-heading"><div><p className="eyebrow">BÚSSOLA FINANCEIRA</p><h1>Sua mesa de cálculo.</h1><p>Calcule no teclado ou simule juros, parcelas e taxas.</p></div><Mascot gesture="grafico"/></div><FinancialCalculator/></main></div>}
