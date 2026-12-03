'use client';
import {useState} from 'react';
import {Check} from 'lucide-react';
import DateInput from './date-input';
import {DESCRIPTION_LIMIT,categories,today,toCents,movementSchema,type Movement} from '../lib/financial-rules';

export default function MovementForm({editing,id,simple,initialType,saving,onSave}:{editing:Movement|null;id:string;simple:boolean;initialType:'income'|'expense';saving:boolean;onSave:(value:Movement)=>Promise<boolean>}){
 const [type,setType]=useState(editing?.type||initialType),[date,setDate]=useState(editing?.date||today()),[status,setStatus]=useState(editing?.status||'paid');
 const [nature,setNature]=useState(editing?.nature||'operating'),[category,setCategory]=useState(editing?.category||(initialType==='income'?'Vendas':'Mercadorias'));
 const [description,setDescription]=useState(editing?.description || '');
 const [error,setError]=useState('');
 const advancedDefault=!simple||!!editing&&(editing.nature!=='operating'||editing.status==='pending'||editing.date!==editing.due||editing.paidDate!==editing.date);
 async function submit(event:React.FormEvent<HTMLFormElement>){event.preventDefault();if(saving)return;setError('');const f=new FormData(event.currentTarget);try{
   const value=movementSchema.parse({id:editing?.id||id,type,description:String(f.get('description')||''),amount:toCents(f.get('amount')),category,date,nature,status,
     due:String(f.get('due')||date),paidDate:status==='paid'?String(f.get('paidDate')||date):undefined,
     payment:f.get('payment'),kind:f.get('kind'),notes:String(f.get('notes')||'')});
   await onSave(value);
 }catch(e:any){setError(e.issues?.[0]?.message||e.message||'Confira os campos e tente novamente.')}}
 return <><h2>{editing?'Editar lançamento':type==='income'?'Adicionar receita':'Registrar despesa'}</h2><p className="form-intro">{simple?'Informe o valor, a descrição e a data. Receita é uma entrada; despesa é uma saída do negócio.':'Registre a movimentação e confira as datas e a classificação abaixo.'}</p>
 <form onSubmit={submit}>
  <fieldset className="type-options"><legend>O que deseja registrar?</legend><label className={type==='income'?'selected':''}><input type="radio" name="type-choice" checked={type==='income'} onChange={()=>{setType('income');if(!editing)setCategory('Vendas')}}/> Receita (entrada)</label><label className={type==='expense'?'selected expense':''}><input type="radio" name="type-choice" checked={type==='expense'} onChange={()=>{setType('expense');if(!editing)setCategory('Mercadorias')}}/> Despesa (saída)</label></fieldset>
  <div className="form-grid">
    <label className="field wide"><span>Descrição</span><textarea className="wrapped-description" cols={40} rows={5} wrap="soft" autoFocus required name="description" maxLength={DESCRIPTION_LIMIT} aria-describedby="description-count" placeholder={type==='income'?'Ex.: Venda de um produto':'Ex.: Conta de energia'} value={description} onChange={event=>setDescription(event.target.value.slice(0, DESCRIPTION_LIMIT))}/><small id="description-count">{description.length}/{DESCRIPTION_LIMIT} caracteres</small></label>
    <label className="field"><span>Valor (R$)</span><input required name="amount" type="number" min="0.01" max="1000000000" step="0.01" placeholder="0,00" defaultValue={editing?editing.amount/100:''}/></label>
    <label className="field"><span>Data do lançamento</span><DateInput required name="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label className="field wide"><span>Categoria</span><select name="category" value={category} onChange={e=>setCategory(e.target.value as Movement['category'])}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
  </div>
  <p className="form-note">{status==='paid'?'Por padrão, este valor já foi recebido ou pago na data escolhida.':'Este valor está previsto e ainda não entrou nem saiu do caixa.'} Para empréstimos, dinheiro do dono ou outra data de pagamento, abra “Mais opções”.</p>
  <details className="advanced-fields" open={advancedDefault||undefined}><summary>Mais opções: pagamento, previsão e classificação</summary><div className="form-grid">
    <label className="field wide"><span>De onde vem essa movimentação?</span><select name="nature" value={nature} onChange={e=>setNature(e.target.value as Movement['nature'])}><option value="operating">Vendas e gastos do negócio (operacional)</option><option value="capital">Dinheiro do dono, retiradas ou investimentos (capital)</option><option value="financing">Empréstimo recebido ou devolvido (principal)</option></select><small>Dinheiro do dono e empréstimos alteram o caixa, mas não contam como vendas ou lucro. Juros pagos são gastos do negócio.</small></label>
    <label className="field"><span>Já foi recebido ou pago?</span><select name="status" value={status} onChange={e=>setStatus(e.target.value as Movement['status'])}><option value="paid">Sim, já foi recebido / pago</option><option value="pending">Não, ainda está previsto</option></select></label>
    <label className="field"><span>Vencimento (se diferente)</span><DateInput name="due" defaultValue={editing?.due||''}/></label>
    {status==='paid'&&<label className="field wide"><span>Data do pagamento (se diferente)</span><DateInput name="paidDate" max={today()} defaultValue={editing?.paidDate||''}/></label>}
    <label className="field"><span>Forma de pagamento</span><select name="payment" defaultValue={editing?.payment||'Pix'}>{['Pix','Dinheiro','Cartão','Boleto','Transferência','Outro'].map(x=><option key={x}>{x}</option>)}</select></label>
    <label className="field"><span>Como o gasto se repete?</span><select name="kind" defaultValue={editing?.kind||'variable'}><option value="variable">Varia conforme a atividade</option><option value="fixed">É fixo ou recorrente</option></select></label>
    <label className="field wide"><span>Observações (opcional)</span><textarea className="wrapped-description" cols={40} rows={3} wrap="soft" name="notes" maxLength={500} defaultValue={editing?.notes}/></label>
  </div></details>
  {error&&<p className="alert error" role="alert">{error}</p>}
  <button disabled={saving} className="button primary full">{saving?'Salvando…':'Salvar lançamento'}<Check size={17}/></button>
 </form></>
}
