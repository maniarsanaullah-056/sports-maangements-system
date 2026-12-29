'use client';
import {useState} from 'react';
import {useAdminResource} from '@/hooks/useAdminResource';
import {Button} from '@/components/ui/Button';
import {ErrorState,LoadingState,EmptyState} from '@/components/ui/States';
import {money,statusLabel} from '@/lib/format';
export function FinancePicker({eligible=false,onSelect}){
 const [source,setSource]=useState(eligible?'eligible':'bookings'),[search,setSearch]=useState(''),[query,setQuery]=useState({page:1,limit:20});
 const path=source==='eligible'?'/admin/invoices/eligible':'/admin/'+source;
 const r=useAdminResource(path,query);
 const total=r.meta?.total??0;
 return <div className="space-y-3"><div className="flex flex-wrap gap-2 items-end">{!eligible&&<label className="text-sm font-semibold">Find by<select className="field mt-1" value={source} onChange={e=>{setSource(e.target.value);setQuery({page:1,limit:20});setSearch('')}}><option value="bookings">Customer / booking</option><option value="invoices">Invoice number</option></select></label>}<form className="flex flex-wrap gap-2 items-end flex-1" onSubmit={e=>{e.preventDefault();setQuery({page:1,limit:20,search:search.trim()})}}><label className="flex-1 text-sm font-semibold">Search<input value={search} onChange={e=>setSearch(e.target.value)} className="field mt-1" placeholder={source==='invoices'?'Invoice number':'Name, phone or booking code'}/></label><Button type="submit">Search</Button></form></div>{r.loading?<LoadingState/>:r.error?<ErrorState message={r.error.message} retry={r.retry}/>:!r.data?.length?<EmptyState title="No matching bookings"/>:<div className="max-h-64 overflow-y-auto space-y-2">{r.data.map(row=><button key={row.id} type="button" className="block w-full text-left rounded-xl border border-line p-3 hover:border-emerald-600" onClick={()=>onSelect(row)}><span className="font-bold block">{row.invoiceNumber||row.bookingCode} · {row.customer?.name}</span><span className="text-xs text-muted">{row.customer?.phone} · {statusLabel(row.paymentStatus)} · Due {money(row.balanceDue)} · Refund due {money(row.refundDue)}</span></button>)}</div>}<div className="flex gap-2 items-center text-sm"><Button variant="secondary" disabled={query.page<=1} onClick={()=>setQuery(q=>({...q,page:q.page-1}))}>Previous</Button><span>{query.page} / {Math.max(1,Math.ceil(total/20))}</span><Button variant="secondary" disabled={query.page*20>=total} onClick={()=>setQuery(q=>({...q,page:q.page+1}))}>Next</Button></div></div>
}
