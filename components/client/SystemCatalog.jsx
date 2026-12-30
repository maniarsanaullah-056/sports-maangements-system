'use client';
import Link from 'next/link';
import {ArrowUpRight,CarFront} from 'lucide-react';
import {usePublicResource} from '@/hooks/usePublicResource';
import {sportsQuery} from '@/lib/api/public';
import {DataState,SportCard,VenueCard} from './PublicData';
export function SystemCatalog(){
 const sports=usePublicResource('/public/sports',sportsQuery),venues=usePublicResource('/public/venues',{limit:6,sort:'-createdAt'});
 return <section className="sl-section sl-catalog" id="catalog"><div className="sl-shell"><div className="sl-section-title"><span className="sl-kicker"><span>02</span> / LIVE CATALOG</span><h2>FIND YOUR <span>NEXT GAME.</span></h2><p>Explore the sports and venues published by the administrator, with actual hourly rates, player capacity and facility information.</p></div>
 <div className="sl-group-heading"><h3>Available sports</h3><Link href="/about">About our sports <ArrowUpRight size={16}/></Link></div>
 <DataState resource={sports} emptyTitle="No sports published yet" emptyDescription="Sports will appear here when the administrator adds them.">{rows=><div className="grid gap-4 grid-cols-2 lg:grid-cols-4">{rows.map(s=><SportCard key={s.id} sport={s}/>)}</div>}</DataState>
 <div className="sl-group-heading"><h3>Featured venues</h3><Link href="/venues">All venues <ArrowUpRight size={16}/></Link></div>
 <DataState resource={venues} emptyTitle="No venues published yet" emptyDescription="Published courts and grounds will appear here.">{rows=><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{rows.map(v=><div key={v.id} className="space-y-2 min-w-0"><VenueCard venue={v} sports={sports.data||[]}/>{v.amenities?.length>0&&<div className="flex flex-wrap gap-1.5 px-1">{v.amenities.slice(0,5).map((a,i)=><span key={i} className="sl-chip">{a}</span>)}</div>}</div>)}</div>}</DataState>
 <article className="sl-card sl-parking"><span className="sl-icon"><CarFront size={24}/></span><div><h3>Parking and venue facilities</h3><p>Check each venue&apos;s listed amenities and address for parking information, where provided. Playing-slot availability is checked for your selected venue and date.</p></div></article></div></section>
}
