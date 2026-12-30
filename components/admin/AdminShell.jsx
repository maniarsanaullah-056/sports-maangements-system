'use client';
import {useState} from 'react';
import {ThemeToggle} from '@/components/ui/ThemeToggle';
import Link from 'next/link';
import {Activity,Menu,X,LogOut} from 'lucide-react';
import {Button} from '@/components/ui/Button';
const groups=[['Overview',['/admin','/admin/reports']],['Bookings',['/admin/bookings','/admin/bookings/pending','/admin/bookings/confirmed','/admin/bookings/completed','/admin/bookings/cancelled','/admin/bookings/new','/admin/calendar']],['Management',['/admin/venues','/admin/sports','/admin/services','/admin/equipment','/admin/inbox']],['Finance',['/admin/invoices','/admin/payments','/admin/expenses','/admin/customers']],['Workspace',['/admin/settings']]];
export function AdminShell({children,items,pathname,onSignOut,signingOut=false,admin}){
 const [open,setOpen]=useState(false);
 return <div className="admin-premium min-h-dvh lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
  {open&&<button aria-label="Close navigation" onClick={()=>setOpen(false)} className="fixed inset-0 z-30 bg-navy/50 lg:hidden"/>}
  <aside className={`fixed inset-y-0 left-0 z-40 w-[250px] max-w-[87vw] flex flex-col bg-navy text-white shadow-xl transition-transform lg:sticky lg:top-0 lg:h-dvh ${open?'translate-x-0':'-translate-x-full lg:translate-x-0'}`}>
   <div className="flex items-center gap-3 p-5 border-b border-white/10 font-bold shrink-0"><span className="grid place-items-center size-10 bg-field text-navy rounded-xl shrink-0"><Activity/></span><div>Sports Admin<span className="block text-xs text-white/60 font-normal">Management workspace</span></div><button aria-label="Close navigation" className="ml-auto lg:hidden" onClick={()=>setOpen(false)}><X/></button></div>
   <nav aria-label="Admin navigation" className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 admin-scroll">{groups.map(([label,routes])=><div key={label} className="mb-4"><p className="text-[10px] uppercase tracking-widest text-white/45 font-bold px-3 mb-1">{label}</p>{routes.map(href=>{const item=items.find(i=>i.href===href);if(!item)return null;const {label,icon:Icon}=item;return <Link key={href} href={href} onClick={()=>setOpen(false)} aria-current={pathname===href?'page':undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold mb-1 transition-colors ${pathname===href?'bg-field text-navy':'text-white/75 hover:bg-white/10'}`}>{Icon&&<Icon size={18} className="shrink-0"/>}{label}</Link>})}</div>)}</nav>
   <div className="border-t border-white/10 p-4 shrink-0"><Link href="/" className="text-field text-xs font-bold block mb-2">System overview</Link><p className="truncate text-xs text-white/60 font-semibold mb-3">{admin?.name||'Administrator'}</p><Button onClick={onSignOut} loading={signingOut} variant="secondary" className="w-full"><LogOut size={18}/>Sign out</Button></div>
  </aside>
  <div className="min-w-0"><header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-line shadow-sm px-4 py-3 flex items-center gap-3"><button onClick={()=>setOpen(true)} aria-label="Open navigation" aria-expanded={open} className="lg:hidden rounded-lg border p-2 border-line"><Menu/></button><span className="font-bold">Admin workspace</span><span className="ml-auto text-xs font-semibold text-muted truncate">{admin?.name||"Administrator"}</span><ThemeToggle/></header><main className="p-4 sm:p-6 max-w-[1800px] mx-auto">{children}</main></div>
 </div>
}
