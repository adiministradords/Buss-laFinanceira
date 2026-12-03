import type { ReactNode } from 'react';
import Brand from './brand';
import Mascot from './mascot';
import {ThemeToggle} from './theme';

export function AccessLayout({children, navigation, signup}: {
  children: ReactNode;
  navigation?: ReactNode;
  signup: boolean;
}) {
  return <div className="auth-page auth-entry">
    <ThemeToggle className="auth-theme-toggle"/>
    <main className="auth-main auth-stage" data-signup={signup} data-switchable={Boolean(navigation)}>
      <header className="auth-illustration">
        <Brand className="auth-brand"/>
        <nav className="auth-switch" aria-label="Acesso à conta">
          {navigation || <a href="/login">Entrar</a>}
        </nav>
      </header>
      <section className="auth-card" aria-labelledby="auth-title">{children}</section>
      <footer className="auth-footer">
        <span>Feito para quem empreende.</span>
        <span>Bússola Financeira © {new Date().getFullYear()}</span>
      </footer>
    </main>
  </div>;
}

export function AccessTitle({children, live}: {children: ReactNode; live?: 'polite'}) {
  return <div className="auth-title-row">
    <h1 id="auth-title" tabIndex={-1} aria-live={live}>{children}</h1>
    <Mascot gesture="boas-vindas"/>
  </div>;
}
