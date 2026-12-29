'use client';
import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';
const ToastContext=createContext(null);
export function ToastProvider({children}) {
 const [items,setItems]=useState([]); const counter=useRef(0);
 const dismiss=useCallback(id=>setItems(current=>current.filter(item=>item.id!==id)),[]);
 const toast=useCallback((message,type='success')=>{const id=++counter.current;setItems(current=>[...current.slice(-2),{id,message,type}]);setTimeout(()=>dismiss(id),5000)},[dismiss]);
 return <ToastContext.Provider value={toast}>{children}<div className="fixed z-50 bottom-4 right-4 left-4 sm:left-auto sm:w-96 space-y-2" aria-live="polite">{items.map(({id,message,type})=><div key={id} className="flex items-start gap-3 bg-white border border-line shadow-xl rounded-xl p-4 text-ink">{type==='error'?<AlertTriangle size={20} className="text-red-600 shrink-0"/>:<CheckCircle2 size={20} className="text-emerald-700 shrink-0"/>}<span className="flex-1 text-sm font-semibold">{message}</span><button type="button" aria-label="Dismiss notification" onClick={()=>dismiss(id)} className="text-muted"><X size={18}/></button></div>)}</div></ToastContext.Provider>
}
export function useToast(){return useContext(ToastContext)}
