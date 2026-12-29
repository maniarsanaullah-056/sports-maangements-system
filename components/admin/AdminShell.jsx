'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Activity,Menu,X,LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
export function AdminShell({children,items,pathname,onSignOut,signingOut=false,admin}){
 const [open,setOpen]=useState(false);
 return <div className="min-h-dvh lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
  {open&&<button aria-label="Close navigation" onClick={()=>setOpen(false)} className="fixed inset-0 z-30 bg-navy/50 lg:hidden"/>}
  <aside className={`fixed inset-y-0 left-0 z-40 w-[250px] flex flex-col bg-navy text-white transition-transform lg:sticky lg:top-0 lg:h-dvh ${open?'translate-x-0':'-translate-x-full lg:translate-x-0'}`}>
   <div className="flex items-center gap-3 p-5 border-b border-white/10 font-bold"><span className="grid place-items-center size-10 bg-field text-navy rounded-xl"><Activity/></span>Sports Admin<button aria-label="Close navigation" className="ml-auto lg:hidden" onClick={()=>setOpen(false)}><X/></button></div>
   <nav aria-label="Admin navigation" className="flex-1 min-h-0 overflow-y-auto p-3">{items.map(({href,label,icon:Icon})=><Link key={href} href={href} onClick={()=>setOpen(false)} aria-current={pathname===href?'page':undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold mb-1 ${pathname===href?'bg-field text-navy':'text-white/75 hover:bg-white/10'}`}>{Icon&&<Icon size={19}/>} {label}</Link>)}</nav>
   <div className="border-t border-white/10 p-4"><Button onClick={onSignOut} loading={signingOut} variant="secondary" className="w-full"><LogOut size={18}/>Sign out</Button></div>
  </aside>
  <div className="min-w-0"><header className="sticky top-0 z-20 bg-white border-b border-line px-4 py-3 flex items-center gap-3"><button onClick={()=>setOpen(true)} aria-label="Open navigation" className="lg:hidden"><Menu/></button><span className="font-bold">Admin workspace</span><span className="ml-auto text-xs font-semibold text-muted truncate">{admin?.name||"Administrator"}</span></header><main className="p-4 sm:p-6">{children}</main></div>
 </div>
}
