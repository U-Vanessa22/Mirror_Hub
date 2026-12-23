import {createContext,useContext,useState,useEffect} from 'react';
import {packages} from '../data/content';
const Context=createContext();
export function CartProvider({children}){const [saved,setSaved]=useState(()=>{try{return JSON.parse(localStorage.getItem('mirror-bag')||'[]').filter(n=>packages.some(p=>p.name===n))}catch{return []}});useEffect(()=>{try{localStorage.setItem('mirror-bag',JSON.stringify(saved))}catch{}},[saved]);return <Context.Provider value={{saved,add:n=>setSaved(v=>v.includes(n)?v:[...v,n]),remove:n=>setSaved(v=>v.filter(x=>x!==n))}}>{children}</Context.Provider>}
export const useCart=()=>useContext(Context);
