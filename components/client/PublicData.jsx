'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, MapPin, Users, ImageOff, Star, Activity } from 'lucide-react';
import { money } from '@/lib/format';
import { EmptyState,ErrorState,LoadingState } from '@/components/ui/States';
import { usePublicResource } from '@/hooks/usePublicResource';
import { sportsQuery } from '@/lib/api/public';
export function safeHttp(value) {try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.href:null;}catch{return null;}}
export function Photo({src,alt,className='',loading='lazy'}) {
  const [failed,setFailed]=useState(null); const valid=safeHttp(src);
  return <div className={`relative overflow-hidden bg-[#143d32] ${className}`}>{valid&&failed!==valid?
    // eslint-disable-next-line @next/next/no-img-element -- admin-managed Cloudinary/external catalog images, rendered without an optimization proxy
    <img src={valid} alt={alt} loading={loading} onError={()=>setFailed(valid)} className="h-full w-full object-cover"/>
    :<div className="grid h-full place-items-center bg-gradient-to-br from-[#102b3b] to-[#27724e] text-white/60"><ImageOff size={30} aria-label="No image available"/></div>}</div>;
}
export function DataState({resource,emptyTitle,emptyDescription,children}){
  if(resource.loading)return <LoadingState/>;
  if(resource.error)return <ErrorState message={resource.error.message} retry={resource.retry}/>;
  if(!resource.data?.length)return <EmptyState title={emptyTitle} description={emptyDescription}/>;
  return children(resource.data);
}
export function SportCard({sport}) {return <Link href={'/venues?sportId='+encodeURIComponent(sport.id)} className="card overflow-hidden block group"><Photo src={sport.image} alt={sport.name} className="h-36"/><div className="p-4 flex items-center justify-between gap-2"><div><h3 className="text-lg font-black">{sport.name}</h3>{sport.description&&<p className="text-muted text-sm line-clamp-2 mt-1">{sport.description}</p>}</div><ArrowUpRight size={20} className="text-emerald-700 shrink-0"/></div></Link>}
export function VenueCard({venue,sports=[]}) {
  const rates=venue.sports||[];
  const min=rates.length?Math.min(...rates.map(s=>s.hourlyRate)):null;
  return <Link href={'/venues/'+encodeURIComponent(venue.slug)} className="card overflow-hidden block group">
    <div className="relative"><Photo src={venue.images?.[0]} alt={venue.name} className="h-52"/>{min!==null&&<span className="absolute right-3 bottom-3 bg-white/95 rounded-xl px-3 py-2 text-sm font-black">From {money(min)}<span className="text-xs font-normal text-muted"> / hr</span></span>}</div>
    <div className="p-5"><h3 className="text-xl font-black">{venue.name}</h3><div className="mt-2 flex flex-wrap gap-3 text-xs text-muted"><span className="inline-flex items-center gap-1"><MapPin size={15}/>{venue.area}</span><span className="inline-flex items-center gap-1"><Users size={15}/>Up to {venue.capacity}</span></div>
      <p className="mt-3 text-sm text-muted line-clamp-2">{venue.description||venue.address}</p><div className="mt-4 flex flex-wrap items-center gap-2">{rates.map(r=>{const sport=sports.find(s=>s.id===String(r.sportId));return sport?<span key={r.sportId} className="rounded-full bg-emerald-50 text-emerald-800 font-semibold text-xs px-2.5 py-1">{sport.name}</span>:null;})}<span className="ml-auto text-emerald-700 font-bold text-sm inline-flex items-center gap-1">View venue <ArrowUpRight size={15}/></span></div>
    </div></Link>;
}
export function SectionHeading({eyebrow,title,description,href,linkLabel}){return <div className="flex flex-wrap gap-4 justify-between items-end mb-7"><div><p className="text-emerald-700 font-bold uppercase tracking-widest text-xs">{eyebrow}</p><h2 className="text-3xl md:text-4xl font-black tracking-tight mt-2">{title}</h2>{description&&<p className="text-muted mt-2 max-w-2xl">{description}</p>}</div>{href&&<Link href={href} className="inline-flex items-center gap-2 text-emerald-700 text-sm font-black">{linkLabel} <ArrowUpRight size={17}/></Link>}</div>}
export function HomeCatalog(){
 const sports=usePublicResource('/public/sports',sportsQuery),venues=usePublicResource('/public/venues',{limit:6,sort:'-createdAt'}),feedback=usePublicResource('/public/feedback',{limit:3});
 return <>
 <section className="shell py-14"><SectionHeading eyebrow="Find your sport" title="Play what you love." description="Browse the active sports offered by our venues."/><DataState resource={sports} emptyTitle="No sports listed yet" emptyDescription="Check back as venues and sports are added.">{rows=><div className="grid gap-4 grid-cols-2 lg:grid-cols-4">{rows.map(s=><SportCard key={s.id} sport={s}/>)}</div>}</DataState></section>
 <section className="shell pb-16"><SectionHeading eyebrow="Find a playing space" title="Featured venues." description="Real venues, current hourly rates and details." href="/venues" linkLabel="All venues"/><DataState resource={venues} emptyTitle="No venues available yet" emptyDescription="New venues will appear here when they are published.">{rows=><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{rows.map(v=><VenueCard venue={v} sports={sports.data||[]} key={v.id}/>)}</div>}</DataState></section>
 <section className="bg-white border-t border-line py-14"><div className="shell"><SectionHeading eyebrow="Community voices" title="What players say." description="Reviews published after moderation." href="/contact#feedback" linkLabel="Share feedback"/><DataState resource={feedback} emptyTitle="No approved feedback yet" emptyDescription="Published player reviews will appear here.">{rows=><div className="grid md:grid-cols-3 gap-4">{rows.map(r=><article key={r.id} className="card p-6"><div className="flex gap-1" aria-label={r.rating+' out of 5 stars'}>{Array.from({length:5},(_,i)=><Star key={i} size={17} className={i<r.rating?'text-amber-500 fill-amber-500':'text-slate-300'}/>)}</div><p className="mt-4 text-ink leading-relaxed">{r.comment}</p><p className="flex items-center gap-2 mt-4 font-bold text-sm"><Activity size={17} className="text-emerald-700"/>{r.name||'Sports Guest'}</p></article>)}</div>}</DataState></div></section>
 </>;
}

export function AboutSports(){const sports=usePublicResource('/public/sports',sportsQuery);return <section className="shell pb-16"><SectionHeading eyebrow="Our sports" title="Explore the games we offer." description="Learn about the sports currently available at our venues."/><DataState resource={sports} emptyTitle="No sports listed yet" emptyDescription="Sports information will appear when published.">{rows=><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{rows.map(s=><SportCard key={s.id} sport={s}/>)}</div>}</DataState></section>}
