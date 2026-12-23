import {createContext,useContext,useEffect,useState} from 'react';
const Context=createContext();
export function ThemeProvider({children}){const [theme,setTheme]=useState(()=>{try{return localStorage.getItem('mirror-theme')==='light'?'light':'dark'}catch{return 'dark'}});useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('mirror-theme',theme)}catch{}},[theme]);return <Context.Provider value={{theme,toggle:()=>setTheme(v=>v==='dark'?'light':'dark')}}>{children}</Context.Provider>}
export const useTheme=()=>useContext(Context);
