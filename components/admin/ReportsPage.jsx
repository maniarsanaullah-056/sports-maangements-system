'use client';
import {useState} from 'react';
import {Download} from 'lucide-react';
import {AdminPage} from './AdminPage';
import {MetricCards} from './DashboardPage';
import {ReportCharts,PeakChart} from '@/components/charts/ReportCharts';
import {useAdminResource} from '@/hooks/useAdminResource';
import {Button} from '@/components/ui/Button';
import {LoadingState,ErrorState,EmptyState} from '@/components/ui/States';
import {api} from '@/lib/api';
import {useToast} from '@/components/ui/Toast';
import {datePKT,money,statusLabel} from '@/lib/format';
import {reportRangeValid,reportTypes} from '@/lib/admin/reporting';
function RevenueTable({title,rows}){return <section className="card p-4 sm:p-5"><h3 className="font-black text-lg mb-3">{title}</h3>{!rows?.length?<EmptyState title="No revenue yet"/>:<div className="divide-y divide-line">{rows.map(row=><div className="flex justify-between gap-3 py-3 text-sm" key={row.id}><span className="break-words">{row.name}</span><strong className="shrink-0">{money(row.revenue)}</strong></div>)}</div>}</section>}
export function ReportsPage(){
 const [draft,setDraft]=useState(()=>({from:datePKT().slice(0,7)+'-01',to:datePKT(),groupBy:'day'})),[query,setQuery]=useState(draft),[type,setType]=useState('summary'),[busy,setBusy]=useState(false),toast=useToast();
 const r=useAdminResource('/admin/reports',query);
 function apply(e){e.preventDefault();if(!reportRangeValid(draft)){toast('Choose a valid date range of at most five years.','error');return;}setQuery({...draft});}
 async function exportCsv(){if(busy)return;setBusy(true);try{const {data}=await api('/admin/reports/export',{query:{...query,type},response:'blob'});const url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download='sports-'+type+'-'+query.from+'-'+query.to+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Report downloaded.');}catch(e){toast(e.message,'error')}finally{setBusy(false)}}
 return <AdminPage title="Analytics & reports" description="Filter actual booking and financial performance. All dates in Asia/Karachi."><div className="space-y-5"><form onSubmit={apply} className="card p-4 flex flex-wrap gap-3 items-end">{['from','to'].map(k=><label key={k} className="text-sm font-bold">{statusLabel(k)}<input type="date" required className="field mt-1" value={draft[k]} onChange={e=>setDraft(v=>({...v,[k]:e.target.value}))}/></label>)}<label className="text-sm font-bold">Group by<select className="field mt-1" value={draft.groupBy} onChange={e=>setDraft(v=>({...v,groupBy:e.target.value}))}>{['day','week','month'].map(k=><option key={k} value={k}>{statusLabel(k)}</option>)}</select></label><Button type="submit">Apply</Button><div className="flex flex-wrap gap-2 items-end"><label className="text-sm font-bold">Export<select className="field mt-1" value={type} onChange={e=>setType(e.target.value)}>{reportTypes.map(t=><option value={t} key={t}>{statusLabel(t)}</option>)}</select></label><Button variant="secondary" loading={busy} disabled={r.loading||!!r.error} onClick={exportCsv}><Download size={17}/>CSV</Button></div></form>{r.loading?<LoadingState/>:r.error?<ErrorState message={r.error.message} retry={r.retry}/>:!r.data?<EmptyState/>:<><p className="text-sm font-bold text-muted">{r.data.from} to {r.data.to} · {statusLabel(r.data.groupBy)}</p><MetricCards data={r.data} report/><ReportCharts charts={r.data.charts}/><div className="grid xl:grid-cols-2 gap-4"><RevenueTable title="Net revenue by venue" rows={r.data.revenuePerVenue}/><RevenueTable title="Net revenue by sport" rows={r.data.revenuePerSport}/><PeakChart rows={r.data.peakHours}/></div></>}</div></AdminPage>
}
