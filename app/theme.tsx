'use client';
import {createContext,useContext,useEffect,useState} from 'react';
import {Moon,Sun} from 'lucide-react';
const ThemeContext=createContext({dark:false,toggle:()=>{}});
export const useTheme=()=>useContext(ThemeContext);
export default function ThemeProvider({children}:{children:React.ReactNode}){const [dark,setDark]=useState(false);useEffect(()=>{const media=matchMedia('(prefers-color-scheme: dark)');const stored=()=>{try{return localStorage.getItem('fineduca-theme')}catch{return null}};const sync=()=>{const saved=stored();setDark(saved==='dark'||(saved!=='light'&&media.matches))};sync();media.addEventListener('change',sync);window.addEventListener('storage',sync);return()=>{media.removeEventListener('change',sync);window.removeEventListener('storage',sync)}},[]);useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.style.colorScheme=dark?'dark':'light'},[dark]);function toggle(){const next=!dark;setDark(next);try{localStorage.setItem('fineduca-theme',next?'dark':'light')}catch{}}return <ThemeContext.Provider value={{dark,toggle}}>{children}<ThemeToggle/></ThemeContext.Provider>}

export function ThemeToggle({className = "public-theme-toggle"}: {className?: string}) {
  const {dark, toggle} = useTheme();
  return <button className={className} onClick={toggle} aria-pressed={dark} aria-label={dark?'Usar tema claro':'Usar tema escuro'}>{dark?<Sun size={18}/>:<Moon size={18}/>}<span>Modo {dark?'claro':'escuro'}</span></button>;
}
