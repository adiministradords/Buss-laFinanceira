import type {Explanation} from '../lib/explanations';
/** Native disclosure: closed by default, keyboard accessible, no duplicated calculation state. */
export default function CalculationExplanation({steps,example}:Explanation){return <details className="calculation-explanation"><summary>Explicação</summary><div><ol>{steps.map((step,i)=><li key={i}>{step}</li>)}</ol><p><strong>Exemplo simples: </strong>{example}</p></div></details>}
