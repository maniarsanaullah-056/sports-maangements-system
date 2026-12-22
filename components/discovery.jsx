"use client";
import Link from "next/link";
import { useEffect,useRef,useState } from "react";
import { api,money } from "../lib/api";
import { Notice } from "./common";

const types={indoor:"Indoor courts",outdoor:"Outdoor courts",ground:"Grounds"};
const venueId=v=>v.id||v._id;

function VenueCard({venue}) {
  const spaces=venue.spaces||[];
  const counts=Object.entries(types).map(([value,label])=>[venue.spaceCounts?.[value]??spaces.filter(s=>s.type===value).length,label]);
  const sports=[...new Set(spaces.flatMap(s=>s.sports||[]))];
  const rates=spaces.reduce((totals,space)=>{
    if(Number.isFinite(space.hourlyRateMinor)&&space.currency){
      totals.set(space.currency,Math.min(totals.get(space.currency)??Infinity,space.hourlyRateMinor));
    }
    return totals;
  },new Map());
  const url="/book/"+encodeURIComponent(venue.businessSlug)+"?venue="+encodeURIComponent(venueId(venue));
  return <article className="card directory-card">
    <div className="venue-visual">{venue.photos?.[0]&&<img src={venue.photos[0]} alt="" loading="lazy" referrerPolicy="no-referrer" onError={event=>{event.currentTarget.hidden=true;}}/>}<span>{venue.area||"SPORTS VENUE"}</span></div>
    <h3>{venue.name}</h3><p className="directory-address">{venue.address}</p>
    <ul className="type-chips" aria-label="Bookable spaces">{counts.filter(([count])=>count>0).map(([count,label])=><li key={label}>{count} {count===1?label.slice(0,-1):label}</li>)}</ul>
    {sports.length>0&&<p className="directory-sports"><strong>Sports:</strong> {sports.join(", ")}</p>}
    <div className="directory-facilities"><h4>Facilities</h4>
      {venue.facilities?.length>0&&<ul className="facility-list">{venue.facilities.map(f=><li key={f}>{f}</li>)}</ul>}
      {venue.parking&&<p>Parking: {venue.parking.status}{venue.parking.paid?" (paid)":""}</p>}
      {!venue.facilities?.length&&!venue.parking&&<p>Facilities have not been listed.</p>}
    </div>
    <div className="directory-card-footer">{rates.size>0&&<p>From <strong>{[...rates].map(([currency,amount])=>money(amount,currency)).join(" / ")}</strong> per hour</p>}
      <Link className="btn btn-venue" href={url} prefetch={false}>View venue <span className="sr-only">{venue.name}</span></Link>
    </div>
  </article>;
}

export function Discovery({preview=false,initialQuery="",initialType=""}) {
  const [rows,setRows]=useState([]),[cursor,setCursor]=useState(null),[busy,setBusy]=useState(true),[error,setError]=useState("");
  const [filters,setFilters]=useState({q:initialQuery,type:initialType,run:0});
  const [moreError,setMoreError]=useState("");
  const nextRequest=useRef(null);
  function query(active,after){
    const params=new URLSearchParams();
    if(active.q)params.set("q",active.q);
    if(active.type)params.set("type",active.type);
    if(after)params.set("cursor",after);
    return "/public/discovery?"+params.toString();
  }
  useEffect(()=>{
    const control=new AbortController();
    api(query(filters),{signal:control.signal}).then(r=>{
      if(control.signal.aborted)return;
      setRows(r.venues||[]);setCursor(r.nextCursor||null);
    }).catch(e=>{if(!control.signal.aborted)setError(e.message);})
      .finally(()=>{if(!control.signal.aborted)setBusy(false);});
    return ()=>{control.abort();nextRequest.current?.abort();nextRequest.current=null;};
  },[filters]);
  function search(event) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    nextRequest.current?.abort();
    setBusy(true);setError("");setMoreError("");setRows([]);setCursor(null);
    setFilters(old=>({q:String(form.get("q")||"").trim(),type:String(form.get("type")||""),run:old.run+1}));
  }
  async function more(){
    if(!cursor||busy||nextRequest.current)return;
    const control=new AbortController();nextRequest.current=control;
    setBusy(true);setMoreError("");
    try {
      const result=await api(query(filters,cursor),{signal:control.signal});
      if(control.signal.aborted)return;
      setRows(old=>{
        const seen=new Set(old.map(venueId));
        return [...old,...(result.venues||[]).filter(v=>!seen.has(venueId(v)))];
      });setCursor(result.nextCursor||null);
    } catch(e){if(!control.signal.aborted)setMoreError(e.message);}
    finally{if(nextRequest.current===control){nextRequest.current=null;setBusy(false);}}
  }
  return <div className="directory">
    {!preview&&<form className="catalog-filter discovery-filter" onSubmit={search}>
      <label>Area or venue<input name="q" placeholder="e.g. Gulshan or your venue name" maxLength={100} defaultValue={initialQuery}/></label>
      <label>Space type<select name="type" defaultValue={initialType}><option value="">All spaces</option>{Object.entries(types).map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></label>
      <button className="btn">Search venues</button>
    </form>}
    {error&&<div className="directory-state"><Notice error={error}/></div>}
    {!error&&!busy&&!rows.length&&<p className="directory-state">{filters.q||filters.type?"No venues match this search. Try another area or space type.":"No venues have been listed yet. Check back soon."}</p>}
    {rows.length>0&&<div className="directory-grid">{(preview?rows.slice(0,3):rows).map(v=><VenueCard key={venueId(v)} venue={v}/>)}</div>}
    {busy&&<p className="directory-state" role="status">Loading venues…</p>}
    {moreError&&<div className="mt-4"><Notice error={moreError}/></div>}
    {preview?<Link className="btn-alt directory-more" href="/venues">Browse all venues</Link>:cursor&&<button className="btn-alt directory-more" disabled={busy} onClick={more}>Load more venues</button>}
  </div>;
}
