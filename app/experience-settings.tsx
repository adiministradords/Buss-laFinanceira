'use client';
import {useEffect,useState} from 'react';
import {Check,BookOpen} from 'lucide-react';
import type {Experience} from '../lib/experience';

export default function ExperienceSettings({value,saving,onSave,onGuide}:{value:Experience;saving:boolean;onSave:(next:Experience)=>Promise<boolean>;onGuide:()=>void}){
  const [draft,setDraft]=useState(value),[message,setMessage]=useState('');
  useEffect(()=>{setDraft(value)},[value]);
  return <section className="panel settings-card experience-settings">
    <div><h2>Seu jeito de usar</h2><p>Escolha quanta informação quer ver. Todas as ferramentas continuam disponíveis nos dois modos.</p></div>
    <form onSubmit={async e=>{e.preventDefault();setMessage('');if(await onSave(draft))setMessage('Preferências salvas. Você pode mudar quando quiser.')}}>
      <fieldset className="mode-options"><legend>Como prefere ver o sistema?</legend>
        <label className={draft.mode==='simple'?'selected':''}><input type="radio" name="experience-mode" value="simple" checked={draft.mode==='simple'} onChange={()=>setDraft({...draft,mode:'simple'})}/><span><strong>Simples</strong><small>O essencial, com explicações curtas.</small></span></label>
        <label className={draft.mode==='detailed'?'selected':''}><input type="radio" name="experience-mode" value="detailed" checked={draft.mode==='detailed'} onChange={()=>setDraft({...draft,mode:'detailed'})}/><span><strong>Detalhado</strong><small>Mais indicadores e análises à vista.</small></span></label>
      </fieldset>
      <details className="optional-preferences"><summary>Personalizar orientações (opcional)</summary><p>Estas respostas só ajustam as orientações. Escolaridade não define seu modo nem limita recursos. Você pode deixar tudo em branco.</p>
        <div className="form-grid">
          <label className="field"><span>Experiência com tecnologia</span><select value={draft.technology} onChange={e=>setDraft({...draft,technology:e.target.value as Experience['technology']})}><option value="unspecified">Prefiro não informar</option><option value="starting">Estou começando</option><option value="comfortable">Já tenho prática</option></select></label>
          <label className="field"><span>Experiência com finanças</span><select value={draft.finance} onChange={e=>setDraft({...draft,finance:e.target.value as Experience['finance']})}><option value="unspecified">Prefiro não informar</option><option value="starting">Estou começando</option><option value="comfortable">Já tenho prática</option></select></label>
          <label className="field wide"><span>Escolaridade (opcional)</span><select value={draft.education} onChange={e=>setDraft({...draft,education:e.target.value as Experience['education']})}><option value="unspecified">Prefiro não informar</option><option value="fundamental">Ensino fundamental</option><option value="medio">Ensino médio</option><option value="tecnico">Ensino técnico</option><option value="superior">Ensino superior</option><option value="other">Outra</option></select></label>
        </div>
      </details>
      <div className="settings-actions"><button className="button primary" disabled={saving}>{saving?'Salvando…':'Salvar preferências'}<Check size={17}/></button><button type="button" className="button outline" onClick={onGuide}><BookOpen size={17}/> Rever primeiros passos</button></div>
      {message&&<p className="inline-success" role="status">{message}</p>}
    </form>
  </section>
}

export function FirstSteps({expanded, onExpand, onDismiss, onAdd, onResult, onTour, saving}: {
  expanded: boolean;
  saving: boolean;
  onExpand: () => void;
  onDismiss: () => void;
  onAdd: () => void;
  onResult: () => void;
  onTour: (trigger: HTMLButtonElement) => void;
}) {
  return <section className="panel first-steps" aria-label="Primeiros passos">
    <div className="first-steps-heading">
      <div><h2>Por onde começar?</h2><p>O mascote mostra onde registrar suas vendas, conferir o resultado e acompanhar suas metas.</p></div>
      <div className="action-group">
        <button type="button" className="button outline" onClick={event => onTour(event.currentTarget)}>Conhecer o menu</button>
        <button type="button" className="text-button" onClick={onExpand} aria-expanded={expanded}>{expanded ? 'Recolher orientação' : 'Ver orientação rápida'}</button>
        <button type="button" className="text-button" disabled={saving} onClick={onDismiss}>Agora não</button>
      </div>
    </div>
    {expanded && <>
      <ol className="guide-steps">
        <li><strong>Registre o que entrou</strong><p>Recebeu por uma venda ou serviço? Escolha “Adicionar receita”.</p></li>
        <li><strong>Registre o que saiu</strong><p>Pagou uma conta ou comprou materiais? Escolha “Registrar despesa”.</p></li>
        <li><strong>Veja quanto sobrou</strong><p>Em Início e Calculadora de lucro, veja as receitas menos as despesas do período.</p></li>
      </ol>
      <div className="action-group">
        <button className="button primary" onClick={onAdd}>Fazer meu primeiro registro</button>
        <button className="button outline" onClick={onResult}>Ver meu resultado</button>
        <button className="text-button" onClick={onDismiss} disabled={saving}>Entendi</button>
      </div>
      <p className="form-note">Você pode rever estas orientações em Configurações.</p>
    </>}
  </section>;
}
