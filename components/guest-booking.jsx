
"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, dateTime, money, requestKey, todayIn, urlPart } from "../lib/api";
import { Notice, Status } from "./common";

export function GuestBooking({slug,venueId=""}) {
  const base="/public/"+urlPart(slug);
  const [catalog,setCatalog]=useState(null),[loading,setLoading]=useState(true),[loadError,setLoadError]=useState("");
  const [selected,setSelected]=useState(null),[day,setDay]=useState(""),[hours,setHours]=useState("1"),[slots,setSlots]=useState(null),[start,setStart]=useState("");
  const [error,setError]=useState(""),[busy,setBusy]=useState(false),[booking,setBooking]=useState(null),[tracked,setTracked]=useState(null),[trackError,setTrackError]=useState(""),[tracking,setTracking]=useState(false);
  const key=useRef(null), committed=useRef(false),guest=useRef({});
  const [conflict,setConflict]=useState(null),[alternatives,setAlternatives]=useState(null),[filters,setFilters]=useState({sport:"",type:"",players:""});
  useEffect(()=>{ const control=new AbortController();
    api(base+"/venues",{signal:control.signal}).then(value=>{if(!control.signal.aborted)setCatalog(value);}).catch(e=>{if(e.name!=="AbortError")setLoadError(e.message);}).finally(()=>{if(!control.signal.aborted)setLoading(false);});
    return ()=>control.abort();
  },[base]);
  function choose(v,s){setSelected({v,s});setDay(todayIn(v.timezone));setHours("1");setSlots(null);setStart("");setBooking(null);setError("");setConflict(null);setAlternatives(null);key.current=null;committed.current=false;}
  function changeSchedule(fn,value){fn(value);setSlots(null);setStart("");setError("");setConflict(null);setAlternatives(null);}
  async function getSlots(e) {
    e.preventDefault(); if(busy||!selected)return;
    setBusy(true);setError("");setSlots(null);setStart("");setConflict(null);setAlternatives(null);key.current=null;committed.current=false;
    try{const p=new URLSearchParams({day,hours});const res=await api(base+"/spaces/"+urlPart(selected.s._id)+"/availability?"+p);setSlots(res.slots||[]);}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  async function reserve(e){
    e.preventDefault(); if(busy||!selected||!start||committed.current)return;
    setBusy(true);setError("");
    const f=new FormData(e.currentTarget);const payload={spaceId:selected.s._id,name:f.get("name").trim(),phone:f.get("phone").trim(),sport:f.get("sport"),players:Number(f.get("players")),startUtc:start,hours:Number(hours)};
    guest.current=payload;
    const signature=JSON.stringify(payload);
    if(key.current?.signature!==signature)key.current={signature,value:requestKey()};
    try{const response=await api(base+"/bookings",{body:payload,key:key.current.value});setBooking(response.booking);setSlots(null);committed.current=true;}
    catch(e){if(e.status===409){setSlots(null);setStart("");setConflict(payload);setAlternatives(null);key.current=null;setError(selected.s.name+" is no longer available for "+dateTime(start,selected.v.timezone)+" to "+dateTime(new Date(Date.parse(start)+Number(hours)*3600000).toISOString(),selected.v.timezone)+". Find alternatives or choose another date.");}else setError(e.message);}
    finally{setBusy(false);}
  }
  async function track(e) {
    e.preventDefault();if(tracking)return;setTracking(true);setTrackError("");setTracked(null);const f=new FormData(e.currentTarget);
    try{const res=await api(base+"/bookings/track",{body:{reference:f.get("reference").trim(),phone:f.get("phone").trim()}});setTracked(res.booking||res);}
    catch(e){setTrackError(e.message);}finally{setTracking(false);}
  }
  function applyFilters(e){e.preventDefault();const f=new FormData(e.currentTarget);setFilters({sport:f.get("sport").trim().toLowerCase(),type:f.get("type"),players:f.get("players")});}
  async function findOther(){
    if(busy||!conflict)return;
    const {spaceId,startUtc,hours,players,sport}=conflict;
    setBusy(true);
    try{setAlternatives(await api(base+"/alternatives?"+new URLSearchParams({spaceId,startUtc,hours,players,sport:sport.toLowerCase()})));}catch(e){setError(e.message);}finally{setBusy(false);}
  }
  function useAlternative(alt){
    const v=(catalog?.venues||[]).find(row=>row.spaces.some(x=>x._id===alt.spaceId));
    const s=v?.spaces.find(x=>x._id===alt.spaceId);
    if(!s)return;
    setSelected({v,s});setDay(new Intl.DateTimeFormat("sv-SE",{timeZone:v.timezone}).format(new Date(alt.startUtc)));setSlots([alt.startUtc]);setStart(alt.startUtc);setConflict(null);setAlternatives(null);setError("");
  }
  const all=(catalog?.venues||[]).filter(v=>!venueId||v._id===venueId);
  const individual=venueId?all[0]:null;
  const sports=[...new Set(all.flatMap(v=>v.spaces.flatMap(s=>s.sports||[])))].sort();
  const venues=all.map(v=>({...v,spaces:v.spaces.filter(s=>(!filters.type||s.type===filters.type)&&(!filters.sport||s.sports.some(x=>x.toLowerCase()===filters.sport))&&(!filters.players||(Number(filters.players)>=s.minPlayers&&Number(filters.players)<=s.maxPlayers)))})).filter(v=>v.spaces.length);
  return <main className="wrap shell booking-shell">
    <Link className="back-to-venues" href="/venues">← Back to venues</Link>
    <div className="booking-header"><div><div className="kicker">Guest booking</div><h1>{individual?.name||catalog?.business?.name||"Book a sports space"}</h1><p className="mt-3">Choose a court, check its dates and times, and book without an account.</p></div><a className="btn-alt" href="#track-booking">Track a booking <span aria-hidden="true">↗</span></a></div>
    {loading&&<div className="mt-5" role="status">Loading venues…</div>}
    <div className="mt-5"><Notice error={loadError}/></div>
    {all.length>0&&<form className="catalog-filter mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end" onSubmit={applyFilters}><label>Sport<select name="sport"><option value="">All sports</option>{sports.map(s=><option key={s}>{s}</option>)}</select></label><label>Space type<select name="type"><option value="">All spaces</option>{["indoor","outdoor","ground"].map(x=><option key={x}>{x}</option>)}</select></label><label>Players<input name="players" type="number" min={1} max={10000}/></label><button className="btn-alt">Apply filters</button></form>}
    {!loading&&!loadError&&!venues.length&&<p className="mt-3">{all.length?"No spaces match these filters.":venueId?"This venue is not available. Explore other venues to find a court.":"No public venues are available for this business."}</p>}
    <div className="mt-7 grid gap-4 md:grid-cols-2">{venues.map(v=><article className="card venue-card" key={v._id}><div className="venue-visual">{v.photos?.[0]&&<img src={v.photos[0]} alt="" loading="lazy" referrerPolicy="no-referrer" onError={event=>{event.currentTarget.hidden=true;}}/>}<span>VENUE</span></div><h2>{v.name}</h2><p className="mt-2">{[v.area,v.address].filter(Boolean).join(" · ")}</p>{v.facilities?.length>0&&<ul className="facility-list" aria-label="Venue facilities">{v.facilities.map(f=><li key={f}>{f}</li>)}</ul>}{v.parking&&<p className="mt-2">Parking: {v.parking.status}{v.parking.paid?" (paid)":""}{v.parking.notes?" · "+v.parking.notes:""}</p>}
      {v.parking&&(v.parking.cars!=null||v.parking.bikes!=null)&&<p>Approximate capacity: {[v.parking.cars!=null?v.parking.cars+" cars":null,v.parking.bikes!=null?v.parking.bikes+" bikes":null].filter(Boolean).join(" / ")}</p>}
      {v.photos?.length>0&&<div className="mt-2 flex flex-wrap gap-3">{v.photos.map((url,i)=><a key={i} className="underline" href={url} rel="noreferrer" target="_blank">Venue photo {i+1}</a>)}</div>}
      <div className="mt-4 grid gap-3">{(v.spaces||[]).map(s=><div className="space-row" key={s._id}><div><h3>{s.name}</h3><p>{s.type} · {money(s.hourlyRateMinor,s.currency)}/hr · {s.minPlayers||1}–{s.maxPlayers} players</p></div><button className="btn-alt" aria-pressed={selected?.s._id===s._id} disabled={busy} onClick={()=>choose(v,s)}>Select space</button></div>)}</div></article>)}</div>
    {selected&&<section className="card booking-panel mt-6" id="booking-details"><p className="kicker">Check times & book</p><h2>{selected.s.name}</h2><p className="mt-2">Times shown in {selected.v.timezone}.</p>
      <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={getSlots}><label>Date<input required type="date" min={todayIn(selected.v.timezone)} value={day} onChange={e=>changeSchedule(setDay,e.target.value)} disabled={busy}/></label><label>Hours<input required type="number" min={1} max={12} value={hours} onChange={e=>changeSchedule(setHours,e.target.value)} disabled={busy}/></label><button className="btn" disabled={busy}>{busy?"Please wait…":"Check availability"}</button></form>
      <div className="mt-4"><Notice error={error}/></div>
      {conflict&&<div className="mt-4 space-y-2"><button className="btn-alt" disabled={busy} onClick={findOther}>Find alternatives</button>{alternatives?.spaces?.map(x=><button key={x.spaceId} className="btn-alt block" onClick={()=>useAlternative(x)}>{x.venueName}: {x.spaceName} · {money(x.quotedMinor,x.currency)}</button>)}{alternatives?.times?.map(x=><button key={x} className="btn-alt block" onClick={()=>useAlternative({spaceId:selected.s._id,startUtc:x})}>{dateTime(x,selected.v.timezone)}</button>)}{alternatives?.tryAnotherDate&&<p>No matching alternatives. Try a different date or duration.</p>}</div>}
      {slots?.length===0&&<p className="mt-3">No slots are available. Try another date, duration, or space.</p>}
      {slots?.length>0&&<form className="mt-5 grid gap-3 sm:grid-cols-2" onSubmit={reserve}>
        <label className="sm:col-span-2">Start time<select required value={start} onChange={e=>setStart(e.target.value)}><option value="">Select a time</option>{slots.map(s=><option value={s} key={s}>{dateTime(s,selected.v.timezone)}</option>)}</select></label>
        <label>Name<input name="name" defaultValue={guest.current.name} autoComplete="name" required maxLength={100}/></label>
        <label>Phone<input name="phone" defaultValue={guest.current.phone} type="tel" autoComplete="tel" required maxLength={30}/></label>
        <label>Sport<select name="sport" defaultValue={guest.current.sport} required>{(selected.s.sports||[]).map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Players<input name="players" type="number" required min={selected.s.minPlayers||1} max={selected.s.maxPlayers} defaultValue={guest.current.players>=selected.s.minPlayers&&guest.current.players<=selected.s.maxPlayers?guest.current.players:selected.s.minPlayers||1}/></label>
        <div className="sm:col-span-2 flex flex-wrap items-center gap-3"><button className="btn" disabled={busy||!start}>Request booking</button><p>Quote: {money(selected.s.hourlyRateMinor*Number(hours),selected.s.currency)} for {hours} {Number(hours)===1?"hour":"hours"}. {selected.v.parking?.paid?"Paid parking is not included.":""}</p></div>
      </form>}
      {booking&&<div className="success mt-4" role="status">Booking reference: <strong>{booking.reference}</strong> <Status value={booking.status}/><p className="mt-2">Save this reference to track your booking. No payment was collected here.</p></div>}
    </section>}
    <section className="card tracking-panel mt-6" id="track-booking"><p className="kicker">Booking status</p><h2>Track a booking</h2><p className="mt-2">Enter the reference and phone number used when booking.</p>
      <form className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={track}><label>Booking reference<input name="reference" defaultValue={booking?.reference||""} key={booking?.reference||"blank"} required/></label><label>Phone<input type="tel" name="phone" required/></label><button className="btn-alt" disabled={tracking}>{tracking?"Checking…":"Track booking"}</button></form>
      <div className="mt-4"><Notice error={trackError}/>{tracked&&<div role="status"><Status value={tracked.status}/><p className="mt-2">{[tracked.venueName,tracked.spaceName,dateTime(tracked.startUtc,tracked.timezone)].filter(Boolean).join(" · ")}</p></div>}</div>
    </section>
  </main>;
}
