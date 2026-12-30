'use client';
import {useEffect,useRef} from 'react';
import {X} from 'lucide-react';
export function Dialog({title,onClose,children,drawer=false,busy=false}){
 const ref=useRef(null);useEffect(()=>{const el=ref.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close();}},[]);
 return <dialog ref={ref} aria-label={title} data-drawer={drawer} onCancel={e=>{e.preventDefault();if(!busy)onClose();}} className={`app-dialog fixed max-h-dvh bg-white border border-line shadow-2xl text-ink p-0 overflow-y-auto ${drawer?'inset-y-0 left-auto right-0 m-0 h-dvh w-full sm:w-[550px] max-w-none rounded-l-2xl':'m-auto w-[calc(100%-2rem)] max-w-xl rounded-2xl'}`}><div className="app-dialog-header sticky top-0 z-10 bg-white border-b border-line flex justify-between items-center gap-3 p-5"><h2 className="text-lg font-black">{title}</h2><button type="button" aria-label="Close dialog" disabled={busy} onClick={onClose} className="app-dialog-close p-2 rounded-lg hover:bg-canvas"><X size={22}/></button></div><div className="app-dialog-body p-5 sm:p-6">{children}</div></dialog>;
}
