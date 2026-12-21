"use client";
import {useRef,useState} from "react";
import {api,dateTime,requestKey,todayIn,urlPart} from "../lib/api";
import {Notice,Status} from "./common";
const id=x=>x.id||x._id;
const addDays=(day,n)=>new Date(Date.parse(day+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
function wall(day,hour,tz){
  const target=day+"T"+hour.padStart(2,"0")+":00", approx=Date.parse(target+"Z");
  const fmt=new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  const matches=[];
  for(let n=-60;n<=60;n++){
    const t=approx+n*900000,p=Object.fromEntries(fmt.formatToParts(t).map(v=>[v.type,v.value]));
    if(p.year+"-"+p.month+"-"+p.day+"T"+p.hour+":"+p.minute===target)matches.push(new Date(t).toISOString());
  }
  return matches;
}
const single=(values)=>{if(values.length!==1)throw new Error("This local time is skipped or occurs twice because the clocks change. Choose another time.");return values[0];};
export function Operations({mode,venues,workspace,onBooked}){
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[note,setNote]=useState(""),[rows,setRows]=useState(null);
  const [venue,setVenue]=useState(""),[spaces,setSpaces]=useState([]),[space,setSpace]=useState(""),[loaded,setLoaded]=useState("");
  const [choices,setChoices]=useState(null),[day,setDay]=useState(""),[hours,setHours]=useState("1"),[customerQuery,setCustomerQuery]=useState("");
  const key=useRef(null),lock=useRef(false);
  const v=venues.find(x=>id(x)===venue),s=spaces.find(x=>id(x)===space);
  const tz=v?.timezone||"Asia/Karachi";
  async function run(fn){if(lock.current)return;lock.current=true;setBusy(true);setError("");setNote("");try{await fn();}catch(e){setError(e.message);}finally{setBusy(false);lock.current=false;}}
  async function getSpaces(){await run(async()=>{const r=await api("/workspace/venues/"+urlPart(venue)+"/spaces");setSpaces(r.spaces.filter(x=>x.active!==false));setLoaded(venue);});}
  async function calendar(e){e.preventDefault();const f=new FormData(e.currentTarget);
    await run(async()=>{const d=f.get("from"),len=Number(f.get("days")),params=new URLSearchParams({from:single(wall(d,"0",tz)),until:single(wall(addDays(d,len),"0",tz))});
      if(space)params.set("spaceId",space);const data=await api("/workspace/calendar?"+params);setRows({...data,bookings:venue&&!space?data.bookings.filter(x=>String(x.venueId)===venue):data.bookings,closures:venue&&!space?data.closures.filter(x=>String(x.venueId)===venue):data.closures,timezone:tz});});}
  async function closeTime(e){e.preventDefault();const f=new FormData(e.currentTarget);
    await run(async()=>{const data=await api("/workspace/closures",{body:{spaceId:space,startUtc:single(wall(f.get("day"),f.get("hour"),tz)),hours:Number(f.get("length")),reason:f.get("reason").trim()}});
      const x=data.closure;setRows(old=>old?{...old,closures:[...old.closures,x]}:old);setNote("Closure added. Refresh the calendar to see it in the selected range.");});}
  async function loadCustomers(e){e.preventDefault();const q=new FormData(e.currentTarget).get("q").trim();
    if(q&&q.length<2){setError("Enter at least two characters.");return;} await run(async()=>{const p=new URLSearchParams();if(q)p.set("q",q);setRows(await api("/workspace/customers?"+p));setCustomerQuery(q);});}
  async function more(){await run(async()=>{const p=new URLSearchParams({after:rows.next});if(customerQuery)p.set("q",customerQuery);
    const data=await api("/workspace/customers?"+p);setRows(old=>({...data,customers:[...old.customers,...data.customers]}));});}
  async function availability(e){e.preventDefault();await run(async()=>{const p=new URLSearchParams({day,hours});setChoices((await api("/public/"+urlPart(workspace.slug)+"/spaces/"+urlPart(space)+"/availability?"+p)).slots);});}
  async function walkIn(e){e.preventDefault();const form=e.currentTarget,f=new FormData(form);
    await run(async()=>{const body={spaceId:space,name:f.get("name").trim(),phone:f.get("phone").trim(),sport:f.get("sport"),players:Number(f.get("players")),hours:Number(hours),startUtc:f.get("start"),source:f.get("source")};
      const sig=JSON.stringify(body);if(key.current?.sig!==sig)key.current={sig,value:requestKey()};
      const r=await api("/workspace/bookings",{body,key:key.current.value});key.current=null;form.reset();setChoices(null);setNote("Booking confirmed: "+r.booking.reference);
      try{await onBooked();}catch{setNote("Booking confirmed: "+r.booking.reference+". Open Bookings and refresh to manage it.");}});}
  const venueFields=<div className="grid gap-3 sm:grid-cols-3">
    <label>Venue<select value={venue} disabled={busy} onChange={e=>{setVenue(e.target.value);setSpace("");setSpaces([]);setLoaded("");setChoices(null);}}><option value="">All venues / select venue</option>{venues.filter(x=>x.active!==false).map(x=><option key={id(x)} value={id(x)}>{x.name}</option>)}</select></label>
    <button className="btn-alt self-end" type="button" disabled={!venue||busy||loaded===venue} onClick={getSpaces}>Load spaces</button>
    <label>Space<select value={space} disabled={busy||!spaces.length} onChange={e=>{setSpace(e.target.value);setChoices(null);}}><option value="">Select a space</option>{spaces.map(x=><option key={id(x)} value={id(x)}>{x.name}</option>)}</select></label></div>;
  return <section className="card mt-5"><h2>{mode==="calendar"?"Calendar & closures":mode==="customers"?"Customer directory":"Add phone or walk-in booking"}</h2>
    {mode!=="customers"&&<><p className="my-3">Times in {tz}. Choose a venue and load its spaces for space-specific actions.</p>{venueFields}</>}
    {mode==="customers"?<>
      <form onSubmit={loadCustomers} className="my-4 flex flex-wrap items-end gap-3"><label>Name or phone<input name="q" maxLength={80}/></label><button className="btn" disabled={busy}>Search customers</button></form>
      {rows?.customers?.length===0&&<p>No matching customers.</p>}
      {rows?.customers?.map(x=><div className="border-t border-[var(--line)] py-3" key={id(x)}><strong>{x.name}</strong><p>{x.phone}{x.email&&" / "+x.email}</p></div>)}
      {rows?.next&&<button className="btn-alt mt-3" disabled={busy} onClick={more}>Load more customers</button>}
    </>:mode==="calendar"?<>
      <form onSubmit={calendar} className="my-4 flex flex-wrap items-end gap-3"><label>Starting date<input name="from" type="date" defaultValue={todayIn(tz)} required/></label><label>Number of days<input name="days" type="number" min={1} max={7} defaultValue={7} required/></label><button className="btn" disabled={busy}>Load calendar</button></form>
      {rows&&<div className="my-4 grid gap-4 sm:grid-cols-2">
        <div><h3>Bookings</h3>{!rows.bookings.length&&<p>No bookings in range.</p>}{rows.bookings.map(x=><div className="border-t border-[var(--line)] py-2" key={id(x)}><strong>{x.customerName}</strong> <Status value={x.status}/><p>{x.reference} / {dateTime(x.startUtc,rows.timezone)}</p></div>)}</div>
        <div><h3>Closures</h3>{!rows.closures.length&&<p>No closures in range.</p>}{rows.closures.map(x=><div className="border-t border-[var(--line)] py-2" key={id(x)}><strong>{x.reason}</strong><p>{dateTime(x.startUtc,rows.timezone)} to {dateTime(x.endUtc,rows.timezone)}</p>{Date.parse(x.endUtc)>Date.now()&&<button className="btn-alt mt-2" disabled={busy} onClick={()=>{if(confirm("Remove this closure?"))run(async()=>{await api("/workspace/closures/"+urlPart(id(x)),{method:"DELETE"});setRows(old=>({...old,closures:old.closures.filter(y=>id(y)!==id(x))}));setNote("Closure removed.");});}}>Remove closure</button>}</div>)}</div>
        {rows.truncated&&<p>Results limited. Choose a shorter range.</p>}
      </div>}
      {space&&<form className="my-4 grid gap-3 border-t border-[var(--line)] pt-4 sm:grid-cols-4" onSubmit={closeTime}><h3 className="sm:col-span-4">Block a space</h3><label>Date<input name="day" type="date" min={todayIn(tz)} required/></label><label>Start hour (0-23)<input name="hour" type="number" min={0} max={23} required/></label><label>Hours<input name="length" type="number" min={1} max={12} defaultValue={1} required/></label><label>Reason<input name="reason" maxLength={200} required/></label><button className="btn" disabled={busy}>Add closure</button></form>}
    </>:space&&<><form className="my-4 flex flex-wrap items-end gap-3" onSubmit={availability}><label>Booking date<input type="date" value={day} min={todayIn(tz)} onChange={e=>{setDay(e.target.value);setChoices(null);}} required/></label><label>Hours<input type="number" min={1} max={12} value={hours} onChange={e=>{setHours(e.target.value);setChoices(null);}} required/></label><button className="btn" disabled={busy}>Check staff booking availability</button></form>
      {choices?.length===0&&<p>No slots in that range.</p>}{choices?.length>0&&<form className="my-4 grid gap-3 sm:grid-cols-2" onSubmit={walkIn}>
      <label>Start time<select name="start" required><option value="">Select a time</option>{choices.map(x=><option value={x} key={x}>{dateTime(x,tz)}</option>)}</select></label>
      <label>Booking source<select name="source"><option value="walk_in">Walk-in</option><option value="phone">Phone</option></select></label>
      <label>Name<input name="name" maxLength={100} required/></label><label>Phone<input type="tel" name="phone" maxLength={30} required/></label>
      <label>Sport<select name="sport" required>{s.sports.map(x=><option key={x}>{x}</option>)}</select></label><label>Players<input type="number" name="players" min={s.minPlayers} max={s.maxPlayers} defaultValue={s.minPlayers} required/></label>
      <button className="btn" disabled={busy}>Confirm staff booking</button></form>}</>}
    <Notice error={error} success={note}/>
  </section>;
}
