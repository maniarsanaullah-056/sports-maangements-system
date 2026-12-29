'use client';
import { useState } from 'react';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePublicResource } from '@/hooks/usePublicResource';
import { sportsQuery,publicVenueQuery } from '@/lib/api/public';
import { DataState,VenueCard } from './PublicData';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
const defaults={sportId:'',area:'',search:'',sort:'name',page:1};
export default function VenueList({initialSport=''}) {
 const [draft,setDraft]=useState({...defaults,sportId:initialSport}),[applied,setApplied]=useState({...defaults,sportId:initialSport});
 const sports=usePublicResource('/public/sports',sportsQuery),venues=usePublicResource('/public/venues',publicVenueQuery(applied));
 const field=(name,value)=>setDraft(s=>({...s,[name]:value}));
 const apply=e=>{e.preventDefault();setApplied({...draft,page:1});};
 const total=venues.meta?.total??0,page=applied.page,pages=Math.max(1,Math.ceil(total/9));
 return <>
 <form onSubmit={apply} className="card p-4 md:p-6 mb-7"><div className="flex items-center gap-2 font-black mb-4"><SlidersHorizontal size={20} className="text-emerald-700"/>Find the right venue</div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
 <Field label="Search venues" id="venue-search"><input id="venue-search" className="field" placeholder="Venue or address" value={draft.search} onChange={e=>field('search',e.target.value)} maxLength={120}/></Field>
 <Field label="Sport" id="venue-sport"><select id="venue-sport" className="field" value={draft.sportId} onChange={e=>field('sportId',e.target.value)}><option value="">All sports</option>{(sports.data||[]).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>{sports.error&&<button type="button" onClick={sports.retry} className="text-xs text-emerald-700 underline">Retry sports</button>}</Field>
 <Field label="Area" id="venue-area"><input id="venue-area" className="field" placeholder="Exact area" value={draft.area} onChange={e=>field('area',e.target.value)} maxLength={100}/></Field>
 <Field label="Sort" id="venue-sort"><select id="venue-sort" className="field" value={draft.sort} onChange={e=>field('sort',e.target.value)}><option value="name">Name A–Z</option><option value="-name">Name Z–A</option><option value="-createdAt">Newest first</option></select></Field>
 </div><div className="mt-4 flex flex-wrap gap-2"><Button type="submit" loading={venues.loading}><Search size={17}/>Apply filters</Button><Button variant="secondary" onClick={()=>{setDraft(defaults);setApplied(defaults)}}>Reset</Button></div></form>
 {!venues.loading&&!venues.error&&<p className="text-muted text-sm mb-4">{total} {total===1?'venue':'venues'} found</p>}
 <DataState resource={venues} emptyTitle="No matching venues" emptyDescription="Try a different sport, area or search.">{rows=><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{rows.map(v=><VenueCard key={v.id} venue={v} sports={sports.data||[]}/>)}</div>}</DataState>
 {!venues.loading&&!venues.error&&pages>1&&<div className="flex justify-between items-center mt-8"><Button variant="secondary" disabled={page<=1} onClick={()=>setApplied(s=>({...s,page:s.page-1}))}><ChevronLeft size={18}/>Previous</Button><span className="text-sm font-bold">Page {page} of {pages}</span><Button variant="secondary" disabled={page>=pages} onClick={()=>setApplied(s=>({...s,page:s.page+1}))}>Next<ChevronRight size={18}/></Button></div>}
 </>;
}
