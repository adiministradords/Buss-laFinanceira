'use client';

import {useEffect, useRef, useState} from 'react';
import {ArrowLeftRight, Calculator, FileChartColumn, LayoutDashboard, Settings, Target, X} from 'lucide-react';
import Brand from './brand';
import Mascot from './mascot';

export const menuSections = [
  {id: 'overview', label: 'Início', Icon: LayoutDashboard, gesture: 'grafico',
    description: 'Escolha o mês para comparar as receitas e despesas registradas e ver quanto sobrou no período. Os últimos lançamentos mostram de onde vieram os valores.'},
  {id: 'finances', label: 'Lançamentos', Icon: ArrowLeftRight, gesture: 'boas-vindas',
    description: 'Vendeu um produto ou pagou um fornecedor? Registre a receita ou a despesa aqui. Nas outras abas, você cadastra produtos, registra vendas e confere o dinheiro em caixa.'},
  {id: 'simulators', label: 'Calculadora de lucro', Icon: Calculator, gesture: 'grafico',
    description: 'Veja o resultado do mês e experimente um preço de venda usando seus custos e a margem que deseja. A aba Calculadora financeira também ajuda a comparar juros e parcelas.'},
  {id: 'reports', label: 'Relatórios', Icon: FileChartColumn, gesture: 'grafico',
    description: 'Compare receitas e despesas no gráfico e veja quais produtos deram mais retorno. Para levar os números para uma reunião, exporte os lançamentos em CSV ou salve o relatório em PDF.'},
  {id: 'goals', label: 'Metas financeiras', Icon: Target, gesture: 'joinha',
    description: 'Quer comprar um equipamento ou montar uma reserva? Escolha o valor e o prazo da meta. Conforme guardar dinheiro, atualize o progresso para ver quanto falta.'},
  {id: 'settings', label: 'Configurações', Icon: Settings, gesture: 'joinha',
    description: 'Atualize o perfil do negócio e sua foto. Escolha o modo Simples ou Detalhado para o painel. Na aba Ajuda e feedback, você encontra respostas e pode registrar uma sugestão.'},
] as const;

export type MenuMode = 'closed' | 'browse' | 'guide';
export const drawerQuery = '(min-width: 301px) and (max-width: 1000px)';

type MenuProps = {
  active: string;
  mode: MenuMode;
  isDrawer: boolean;
  homeHref: string;
  onStart: (trigger: HTMLButtonElement) => void;
  onCloseGuide: () => void;
  onCloseMenu: () => void;
  onVisit: (id: string) => void;
};

function MenuLinks({active, guideStep, onSelect}: {
  active: string;
  guideStep?: number;
  onSelect: (index: number) => void;
}) {
  const guiding = guideStep !== undefined;
  return <nav aria-label="Navegação principal">
    {menuSections.map(({id, label, Icon}, index) => {
      const highlighted = guiding && guideStep === index + 1;
      return <button type="button" key={id}
        className={guiding ? (highlighted ? 'guide-target' : '') : (active === id ? 'active' : '')}
        aria-current={guiding ? (highlighted ? 'step' : undefined) : (active === id ? 'page' : undefined)}
        aria-label={guiding ? 'Conhecer ' + label : undefined}
        aria-controls={guiding ? 'mascot-guide' : undefined}
        onClick={() => onSelect(index)}>
        <Icon size={19} aria-hidden="true"/><span>{label}</span>
      </button>;
    })}
  </nav>;
}

function GuidedMenu({active, onClose, onVisit}: {
  active: string;
  onClose: () => void;
  onVisit: (id: string) => void;
}) {
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const section = step > 0 ? menuSections[step - 1] : null;
  const last = step === menuSections.length;

  useEffect(() => {
    heading.current?.focus({preventScroll: true});
    if (window.matchMedia(drawerQuery).matches) {
      heading.current?.closest('section')?.scrollIntoView({block: 'nearest'});
    }
  }, [step]);

  return <>
    <MenuLinks active={active} guideStep={step} onSelect={index => setStep(index + 1)}/>
    <section id="mascot-guide" className="mascot-guide-card" aria-label="Guia do mascote">
      <div className="mascot-guide-header">
        <span className="mascot-guide-kicker">Guia do mascote</span>
        <button type="button" className="mascot-guide-close icon-button" onClick={onClose} aria-label="Fechar guia"><X size={18}/></button>
      </div>
      <div className="mascot-guide-title">
        <Mascot gesture={section?.gesture ?? 'boas-vindas'}/>
        <h2 ref={heading} tabIndex={-1} aria-describedby={section ? 'guide-position guide-description' : 'guide-description'}>
          {section?.label ?? 'Vamos conhecer a Bússola?'}
        </h2>
      </div>
      <p id="guide-description">{section?.description ?? 'Vou te mostrar onde registrar uma venda, descobrir quanto sobrou no mês e planejar a próxima compra do seu negócio. Podemos seguir em ordem ou você pode escolher um item do menu.'}</p>
      {section && <div className="mascot-guide-progress">
        <span id="guide-position">Seção {step} de {menuSections.length}</span>
        <div aria-hidden="true">{menuSections.map(({id}, index) => <i key={id} className={index < step ? 'visited' : ''}/>)}</div>
      </div>}
      <div className="mascot-guide-actions">
        {section
          ? <button type="button" className="text-button" onClick={() => setStep(step - 1)}>Voltar</button>
          : <button type="button" className="text-button" onClick={onClose}>Agora não</button>}
        <button type="button" className="button primary" onClick={last ? onClose : () => setStep(step + 1)}>
          {last ? 'Concluir' : section ? 'Próxima' : 'Começar'}
        </button>
      </div>
      {section && <button type="button" className="mascot-guide-visit" aria-label={'Abrir ' + section.label} onClick={() => onVisit(section.id)}>Abrir esta seção</button>}
    </section>
  </>;
}

export default function DashboardMenu({active, mode, isDrawer, homeHref, onStart, onCloseGuide, onCloseMenu, onVisit}: MenuProps) {
  const sidebar = useRef<HTMLElement>(null);
  const wasModal = useRef(false);
  const showing = mode !== 'closed';
  const guiding = mode === 'guide';
  const modal = isDrawer && showing;

  useEffect(() => {
    const entered = modal && !wasModal.current;
    wasModal.current = modal;
    if (entered && !guiding && !sidebar.current?.contains(document.activeElement)) {
      const current = sidebar.current?.querySelector<HTMLButtonElement>('nav button[aria-current="page"]');
      (current ?? sidebar.current?.querySelector<HTMLButtonElement>('nav button'))?.focus();
    }
  }, [modal, guiding]);

  useEffect(() => {
    if (!showing) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (guiding) onCloseGuide();
        else onCloseMenu();
      } else if (modal && event.key === 'Tab') {
        const items = Array.from(sidebar.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') ?? [])
          .filter(item => item.getClientRects().length > 0);
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [showing, guiding, modal, onCloseGuide, onCloseMenu]);

  return <>
    <aside ref={sidebar} id="main-sidebar" className={'sidebar' + (showing ? ' mobile-open' : '') + (guiding ? ' guiding' : '')}
      role={modal ? 'dialog' : undefined} aria-modal={modal || undefined} aria-label="Menu da Bússola">
      <Brand href={homeHref}/>
      <p className="nav-label">SEU NEGÓCIO</p>
      <button type="button" className="sidebar-close icon-button" aria-label="Fechar menu" onClick={onCloseMenu}><X size={22}/></button>
      <div className="menu-guide-area">
        {guiding
          ? <GuidedMenu active={active} onClose={onCloseGuide} onVisit={onVisit}/>
          : <MenuLinks active={active} onSelect={index => onVisit(menuSections[index].id)}/>}
      </div>
      <div className="sidebar-bottom">
        <button type="button" className="mascot-guide-launcher" hidden={guiding} onClick={event => onStart(event.currentTarget)}>
          <Mascot gesture="joinha" insideControl/>
          <span>Guia do mascote</span>
        </button>
        <div className="sidebar-foot"><span>Seu negócio,<br/>no caminho certo.</span></div>
      </div>
    </aside>
    {modal && <button type="button" className="scrim" aria-label="Fechar menu" tabIndex={-1} onClick={onCloseMenu}/>}
  </>;
}
