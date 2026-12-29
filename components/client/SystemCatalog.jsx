'use client';
import Link from 'next/link';
import {ArrowUpRight,CarFront} from 'lucide-react';
import {usePublicResource} from '@/hooks/usePublicResource';
import {sportsQuery} from '@/lib/api/public';
import {DataState,SportCard,VenueCard,SectionHeading} from './PublicData';
export function SystemCatalog(){
 const sports=usePublicResource('/public/sports',sportsQuery),venues=usePublicResource('/public/venues',{limit:6,sort:'-createdAt'});
 return <section className="shell py-16 md:py-20 scroll-mt-24" id="catalog"><SectionHeading eyebrow="Live catalog" title="Discover the games and spaces." description="Explore the sports and venues published by the administrator, with actual hourly rates, player capacity and facility information."/>
 <div className="mb-5 flex items-center justify-between"><h3 className="text-xl font-black">Available sports</h3><Link href="/about" className="text-emerald-700 font-bold text-sm inline-flex gap-1">About our sports <ArrowUpRight size={16}/></Link></div>
 <DataState resource={sports} emptyTitle="No sports published yet" emptyDescription="Sports will appear here when the administrator adds them.">{rows=><div className="grid gap-4 grid-cols-2 lg:grid-cols-4">{rows.map(s=><SportCard key={s.id} sport={s}/>)}</div>}</DataState>
 <div className="mt-10 mb-5 flex items-center justify-between"><h3 className="text-xl font-black">Featured venues</h3><Link href="/venues" className="text-emerald-700 font-bold text-sm inline-flex gap-1">All venues <ArrowUpRight size={16}/></Link></div>
 <DataState resource={venues} emptyTitle="No venues published yet" emptyDescription="Published courts and grounds will appear here.">{rows=><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{rows.map(v=><div key={v.id} className="space-y-2 min-w-0"><VenueCard venue={v} sports={sports.data||[]}/>{v.amenities?.length>0&&<div className="flex flex-wrap gap-1.5 px-1">{v.amenities.slice(0,5).map((a,i)=><span key={i} className="text-xs rounded-full bg-emerald-50 text-emerald-800 px-2 py-1">{a}</span>)}</div>}</div>)}</div>}</DataState>
 <div className="card p-5 sm:p-6 mt-8 flex gap-4 items-start"><span className="grid place-items-center size-12 rounded-xl bg-emerald-50 text-emerald-700 shrink-0"><CarFront size={24}/></span><div><h3 className="font-black">Parking and venue facilities</h3><p className="text-sm text-muted mt-1">Check each venue’s listed amenities and address for parking information, where provided. Playing-slot availability is checked for your selected venue and date.</p></div></div></section>
}
