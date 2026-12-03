import type { Metadata } from 'next';
import './globals.css';
import './reference-design.css';
import './menu-guide.css';
import ThemeProvider from './theme';
export const metadata:Metadata={title:'Bússola Financeira — Seu negócio no caminho certo',description:'Calculadoras, controle de caixa e planejamento financeiro para quem empreende.',icons:{icon:'/bussola.png'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body><ThemeProvider>{children}</ThemeProvider></body></html>}
