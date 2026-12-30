'use client';
import Link from 'next/link';
import {CalendarCheck,Clock,Wallet,TrendingUp,Receipt,ArrowDownLeft} from 'lucide-react';
import {AdminPage} from './AdminPage';
import {useAdminResource} from '@/hooks/useAdminResource';
import {EmptyState,ErrorState,LoadingState} from '@/components/ui/States';
import {ReportCharts} from '@/components/charts/ReportCharts';
import {reportMetrics} from '@/lib/admin/reporting';
import {money,statusLabel,timeLabel} from '@/lib/format';
const icons=[Wallet,Receipt,ArrowDownLeft,TrendingUp];
const tones=['green','blue','amber','teal','violet','red'];
const metricTone=(key,i)=>/refund|cancel/i.test(key)?'red':/pending|due/i.test(key)?'amber':/profit|completed/i.test(key)?'green':/expense/i.test(key)?'violet':tones[i%tones.length];
export function MetricCards({data,report=false}){
 const entries=[['totalBookings','Total bookings',false],...(!report?[['todaysBookingCount',"Today's bookings",false]]:[]),...Object.keys(data.counts||{}).map(k=>['counts.'+k,statusLabel(k),false]),...reportMetrics.map(([k,l])=>[k,l,true]),...(report?[['cancellationRate','Cancellation rate','percent'],['totalCustomers','Customers',false],['repeatCustomers','Repeat customers',false],['repeatCustomerRate','Repeat customer rate','percent']]:[])];
 return <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4">{entries.map(([key,label,format],i)=>{const value=key.startsWith('counts.')?data.counts?.[key.slice(7)]:data[key],fair=format===true?money(value):format==='percent'?(value??0)+'%':value??0,Icon=icons[i%icons.length];return <article key={key} data-tone={metricTone(key,i)} className="card admin-metric relative p-4 sm:p-5 min-w-0"><div className="flex justify-between gap-2 items-start"><p className="text-xs sm:text-sm font-bold text-muted">{label}</p><span className="admin-metric-icon"><Icon size={17}/></span></div><p className="admin-metric-value mt-3 text-lg sm:text-2xl font-black break-words">{fair}</p></article>})}</div>
}
function BookingList({title,data,icon:Icon}){return <section className="card p-4 sm:p-5"><div className="flex justify-between gap-3 items-center"><h2 className="text-lg font-black flex gap-2 items-center"><Icon size={20}/>{title}</h2><Link href="/admin/bookings" className="font-bold text-emerald-700 text-xs">All bookings</Link></div>{!data?.length?<p className="p-4 text-muted">No bookings to display.</p>:<div className="divide-y divide-line">{data.map(b=><div key={b.id} className="py-3 flex justify-between gap-3 items-start"><div><p className="font-bold text-sm">{b.bookingCode} · {b.customer?.name}</p><p className="text-xs text-muted">{b.venueName} · {b.date} · {timeLabel(b.startMin)}–{timeLabel(b.endMin)}</p></div><span className="text-xs font-bold text-emerald-800">{statusLabel(b.status)}</span></div>)}</div>}</section>}
export function DashboardPage(){
 const r=useAdminResource('/admin/dashboard');
 return <AdminPage title="Dashboard" description="Live booking operations, payments and business performance in PKR." actionHref="/admin/bookings/new" actionLabel="Manual booking">{r.loading?<LoadingState/>:r.error?<ErrorState message={r.error.message} retry={r.retry}/>:!r.data?<EmptyState/>:<div className="space-y-6"><div className="pitch rounded-2xl p-6 sm:p-8 text-white"><p className="text-xs uppercase tracking-widest text-field font-bold">Sports operations</p><h2 className="text-2xl sm:text-4xl font-black mt-2">Game day, under control.</h2><p className="mt-2 text-white/70 text-sm">Your bookings, finances and venue activity in one workspace.</p></div><MetricCards data={r.data}/><div className="grid xl:grid-cols-2 gap-4"><BookingList title="Today’s bookings" data={r.data.todaysBookings} icon={CalendarCheck}/><BookingList title="Upcoming events" data={r.data.upcomingEvents} icon={Clock}/></div><h2 className="text-xl font-black">Last 12 months</h2><ReportCharts charts={r.data.charts}/></div>}</AdminPage>
}
