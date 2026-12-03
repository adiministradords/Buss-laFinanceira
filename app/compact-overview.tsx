'use client';
// Compact screens share the active provider logout without changing their layout.
import Explanation from './calculation-explanation';
import {progressExplanation} from '../lib/explanations';
import Brand from './brand';
import Mascot from './mascot';
const money=(value:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value/100);
export default function CompactOverview({name,balance,income,expense,goal,ready,localMode,cloudMode,onLogout,explanations}:any){return <section className="compact-overview" aria-label="Resumo para tela compacta"><Brand/><h1>Olá, {name.split(' ')[0]}.</h1><p className="compact-subtitle">Seu negócio em um olhar.</p>{!ready?<p role="status">Carregando…</p>:<><div className="compact-balance"><span>Saldo registrado</span><strong>{money(balance)}</strong>{explanations&&<Explanation {...explanations.balance}/>}</div><dl className="compact-stats"><div><dt>Receitas do mês</dt><dd>{money(income)}{explanations&&<Explanation {...explanations.income}/>}</dd></div><div><dt>Despesas do mês</dt><dd>{money(expense)}{explanations&&<Explanation {...explanations.expense}/>}</dd></div></dl><article className="compact-goal"><h2>Próxima meta</h2>{goal?<><strong>{goal.title}</strong><p>{Math.min(100,Math.round(goal.current/goal.target*100))}% alcançado</p><Explanation {...progressExplanation(goal.current,goal.target,true)}/></>:<p>Nenhuma meta registrada.</p>}</article></>}<details className="compact-mascot-guide">
  <summary><Mascot gesture="joinha" insideControl/>Guia do resumo</summary>
  <p>Comece pelo saldo para ver o dinheiro disponível. Depois, compare as receitas e despesas do mês e confira o progresso da sua próxima meta.</p>
</details><p className="compact-guidance">Para editar dados, ver gráficos e relatórios completos, continue no celular ou computador.</p>{localMode&&<p className="compact-local">Demonstração: os dados pertencem a este navegador e não são sincronizados.</p>}{localMode||cloudMode?<button className="button outline full" onClick={onLogout}>Sair</button>:<a className="button outline full" href="/signout-with-chatgpt?return_to=%2Flogin">Sair</a>}</section>}
