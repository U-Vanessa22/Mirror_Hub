import {createContext,useContext} from 'react';import {packages} from '../data/content';
const Context=createContext(packages);export function ProductProvider({children}){return <Context.Provider value={packages}>{children}</Context.Provider>};export const useProducts=()=>useContext(Context);
