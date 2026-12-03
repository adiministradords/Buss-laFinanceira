import {arithmetic} from './decimal-arithmetic.ts';
export function finiteResult(value:number){if(!Number.isFinite(value))throw new Error('O resultado desta simulação não é finito.');return Object.is(value,-0)?0:value}
export function inputNumber(value:unknown,label='Valor',max=1e9){if(typeof value!=='string'&&typeof value!=='number')throw new Error(label+': informe um número.');const text=String(value).trim().replace(',','.');if(!/^\d+(\.\d{1,6})?$/.test(text))throw new Error(label+': use um número positivo com até 6 casas decimais.');const n=Number(text);if(!Number.isFinite(n)||n<0||n>max)throw new Error(label+': valor fora do limite.');return n}
export function periods(value:unknown){const n=inputNumber(value,'Prazo',1200);if(!Number.isInteger(n)||n<1)throw new Error('O prazo deve ser inteiro, de 1 a 1.200 períodos.');return n}
export function futureValue(principal:number,rate:number,n:number){if(principal<=0||principal>1e9||!Number.isFinite(principal))throw new Error('Capital deve ser maior que zero e até R$ 1 bilhão.');if(!Number.isFinite(rate)||rate<0||rate>100)throw new Error('Taxa deve estar entre 0% e 100% por período.');periods(n);return finiteResult(principal*Math.exp(n*Math.log1p(rate/100)))}
export function installment(principal:number,rate:number,n:number){futureValue(principal,0,n);if(!Number.isFinite(rate)||rate<0||rate>100)throw new Error('Taxa deve estar entre 0% e 100% ao mês.');return finiteResult(rate===0?principal/n:principal*(rate/100)/(-Math.expm1(-n*Math.log1p(rate/100))))}
export function equivalentRate(rate:number,direction:'annual'|'monthly'){if(!Number.isFinite(rate)||rate<0||rate>1000)throw new Error('Taxa deve estar entre 0% e 1.000%.');return finiteResult(Math.expm1(Math.log1p(rate/100)*(direction==='annual'?12:1/12))*100)}
export function simulate(kind:string,values:Record<string,string>){const n=(key:string)=>inputNumber(values[key],key);let result=0;if(kind==='price'){if(n('cost')+n('variable')<=0)throw new Error('Informe um custo maior que zero.');if(n('tax')+n('margin')>=100)throw new Error('A soma de tributos e margem deve ser menor que 100%.');result=(n('cost')+n('variable'))/(1-(n('tax')+n('margin'))/100)}else if(kind==='break'){if(n('price')<=n('variable'))throw new Error('O preço deve ser maior que o gasto variável por unidade.');result=Math.ceil(n('fixed')/(n('price')-n('variable')))}else if(kind==='goal'){result=Math.max(0,n('target')-n('initial'))/periods(values.months)}else if(kind==='result')result=n('income')-n('cost')-n('expense');else throw new Error('Simulação desconhecida.');return finiteResult(result)}
export type Operator='+'|'-'|'*'|'/';
export type CalcState = { display: string; left: string | null; operator: Operator | null; fresh: boolean; memory: string; error: string };
export const initialCalc: CalcState = {display:'0', left:null, operator:null, fresh:true, memory:'0', error:''};

export function calcKey(state: CalcState, key: string): CalcState {
  const clear = {...initialCalc, memory: state.memory};
  if (key === 'AC') return clear;
  if (key === 'MC') return {...state, memory:'0'};
  const {display, left, operator, memory, fresh} = state;
  if (/^\d$/.test(key) || key === '.') {
    const current = fresh || state.error ? '0' : display;
    const next = key === '.' ? (current.includes('.') ? current : current + '.') :
      current === '0' ? key : current === '-0' ? '-' + key : current + key;
    return {...(state.error ? clear : state), display:next, fresh:false};
  }
  if (state.error) return state;
  try {
    if (key === '⌫') {
      const rest = fresh ? '' : display.slice(0, -1);
      return {...state, display:rest && rest !== '-' ? rest : '0', fresh:false};
    }
    if (key === '±') return {...state, display:arithmetic('0','-',display), fresh:false};
    if (key === '%') {
      const percent = arithmetic(display,'*','0.01');
      return {...state, display:left !== null && (operator === '+' || operator === '-') ? arithmetic(left,'*',percent) : percent, fresh:false};
    }
    if (key === 'MR') return {...state, display:memory, fresh:operator === null};
    if (key === 'M+' || key === 'M-') return {...state, memory:arithmetic(memory,key === 'M+' ? '+' : '-',display), fresh:true};
    const pending = left !== null && operator !== null && !fresh;
    if (key === '=' || key === '+' || key === '-' || key === '*' || key === '/') {
      if (key === '=' && !pending) return state;
      const result = pending ? arithmetic(left,operator,display) : display;
      return {...state, display:result, left:key === '=' ? null : result, operator:key === '=' ? null : key, fresh:true};
    }
    return state;
  } catch (error) {
    return {...state, error:(error as Error).message, fresh:true};
  }
}
