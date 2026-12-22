
"use client";
import { useEffect,useRef,useState } from "react";
import {api,dateTime,money,requestKey,urlPart} from "../lib/api";
import {Notice,Status} from "./common";
import {Operations} from "./operations";
import {Collections} from "./collections";

const V="/workspace/venues", B="/workspace/bookings";
const itemId=x=>x.id||x._id;
const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
function replace(list,item){return list.some(x=>itemId(x)===itemId(item))?list.map(x=>itemId(x)===itemId(item)?item:x):[...list,item];}
async function readInitial(signal){
  const names=["workspace","venues","bookings"];
  const routes=["/workspace",V,B];
  const out=await Promise.allSettled(routes.map(p=>api(p,{signal})));
  return {values:Object.fromEntries(out.map((x,i)=>[names[i],x.status==="fulfilled"?x.value?.[names[i]]:null])),errors:out.filter(x=>x.status==="rejected"&&x.reason?.name!=="AbortError").map(x=>x.reason.message)};
}

export function Owner(){
  const [data,setData]=useState({venues:[],bookings:[]}),[error,setError]=useState(""),[initial,setInitial]=useState(true),[tab,setTab]=useState("calendar"),[q,setQ]=useState(""),[status,setStatus]=useState("");
  const [editing,setEditing]=useState(null),[adding,setAdding]=useState(false),[spaceVenue,setSpaceVenue]=useState(null),[ledger,setLedger]=useState(null),[busy,setBusy]=useState(false);
  useEffect(()=>{const c=new AbortController();readInitial(c.signal).then(({values,errors})=>{if(!c.signal.aborted){setData({workspace:values.workspace,venues:values.venues||[],bookings:values.bookings||[]});setError(errors.join(" "));setInitial(false);}});return ()=>c.abort();},[]);
  async function update(id,next){
    if(busy)return;setBusy(true);setError("");
    try{const x=await api(B+"/"+urlPart(id)+"/status",{body:{status:next}});setData(d=>({...d,bookings:replace(d.bookings,{...d.bookings.find(b=>itemId(b)===id),...x.booking})}));}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  async function archive(v){
    if(busy||!confirm("Archive this venue? It will be hidden from public listings."))return;
    setBusy(true);setError("");try{await api(V+"/"+urlPart(itemId(v)),{method:"DELETE"});setData(d=>({...d,venues:d.venues.map(x=>itemId(x)===itemId(v)?{...x,active:false}:x)}));if(itemId(spaceVenue||{})===itemId(v))setSpaceVenue(null);}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  function venueSaved(v){setData(d=>({...d,venues:replace(d.venues,v)}));setEditing(null);setAdding(false);}
  const list=data.bookings.filter(b=>(!status||b.status===status)&&(!q||[b.reference,b.venueName,b.spaceName,b.customerName].some(v=>String(v||"").toLowerCase().includes(q.toLowerCase()))));
  return <><div className="workspace-heading"><div><div className="kicker">Owner workspace</div><h1>{data.workspace?.name||"Your workspace"}</h1></div>
    {data.workspace?.slug&&<a className="btn-alt mt-4" href={"/book/"+urlPart(data.workspace.slug)}>Open public booking page</a>}</div>
    {initial?<p className="mt-5" role="status">Loading workspace…</p>:<>
      <nav className="workspace-nav" aria-label="Owner workspace">{[["calendar","Calendar & closures"],["bookings","Bookings & payments"],["venues","Venues & spaces"],["walkin","New staff booking"],["customers","Customers"],["collections","Collections"]].map(([key,label])=><button key={key} className="workspace-tab" aria-pressed={tab===key} onClick={()=>setTab(key)}>{label}</button>)}</nav><Notice error={error}/>
      {tab==="venues"?<section className="mt-5 grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2>Venues</h2><button className="btn" onClick={()=>{setAdding(!adding);setEditing(null);}}>New venue</button></div>
        {(adding||editing)&&<VenueEditor key={editing?itemId(editing):"new"} item={editing} done={venueSaved} close={()=>{setAdding(false);setEditing(null);}}/>}
        {data.venues.length===0&&<p>No venues yet. Add one to get started.</p>}
        <div className="grid gap-3 md:grid-cols-2">{data.venues.map(v=><article key={itemId(v)} className="card"><h3>{v.name}</h3><p className="mt-2">{v.address}</p><p>{v.timezone} · Parking: {v.parking?.status||"not listed"}</p>{v.active===false?<p>Archived</p>:<div className="mt-4 flex flex-wrap gap-2">
          <button className="btn-alt" onClick={()=>{setAdding(false);setEditing(v);}}>Edit</button><button className="btn-alt" onClick={()=>setSpaceVenue(v)}>Manage spaces</button><button className="btn-alt" disabled={busy} onClick={()=>archive(v)}>Archive</button>
        </div>}</article>)}</div>
        {spaceVenue&&<Spaces key={itemId(spaceVenue)} venue={spaceVenue} close={()=>setSpaceVenue(null)}/>}
      </section>:tab==="collections"?<Collections/>:tab!=="bookings"?<Operations key={tab} mode={tab} venues={data.venues} workspace={data.workspace} onBooked={async()=>{const r=await api(B);setData(d=>({...d,bookings:r.bookings||[]}));}}/>:<section className="mt-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2>Bookings</h2><button className="btn-alt" disabled={busy} onClick={async()=>{setBusy(true);setError("");try{const x=await api(B);setData(d=>({...d,bookings:x.bookings||[]}));}catch(e){setError(e.message);}finally{setBusy(false);}}}>Refresh bookings</button></div>
      <div className="my-4 grid gap-3 sm:grid-cols-2"><label>Search loaded bookings<input value={q} onChange={e=>setQ(e.target.value)} placeholder="Reference, customer or venue"/></label><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{["pending","confirmed","cancelled","declined","expired","completed","no_show"].map(s=><option key={s}>{s}</option>)}</select></label></div>
      {list.length===0&&<p>No matching bookings.</p>}
      <div className="grid gap-3">{list.map(b=><article className="card" key={itemId(b)}><div className="flex flex-wrap items-center justify-between gap-2"><h3>{b.customerName||"Guest"} · {b.reference}</h3><Status value={b.status}/></div><p className="mt-2">{b.venueName} · {b.spaceName} · {dateTime(b.startUtc,b.timezone)} – {dateTime(b.endUtc,b.timezone)}</p><p className="mt-1">{money(b.quotedMinor,b.currency)}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {b.status==="pending"&&<><button className="btn" disabled={busy} onClick={()=>update(itemId(b),"confirmed")}>Confirm</button><button className="btn-alt" disabled={busy} onClick={()=>update(itemId(b),"declined")}>Decline</button></>}
          {["pending","confirmed"].includes(b.status)&&<button className="btn-alt" disabled={busy} onClick={()=>{if(confirm("Cancel this booking?"))update(itemId(b),"cancelled");}}>Cancel</button>}
          {b.status==="confirmed"&&<button className="btn-alt" disabled={busy||!b.endUtc||Date.parse(b.endUtc)>Date.now()} onClick={()=>update(itemId(b),"completed")}>Mark complete</button>}
          {b.status==="confirmed"&&<button className="btn-alt" disabled={busy||Date.parse(b.endUtc)>Date.now()} onClick={()=>{if(confirm("Mark this booking as a no-show?"))update(itemId(b),"no_show");}}>Mark no-show</button>}
          {b.status==="confirmed"&&Date.parse(b.endUtc)>Date.now()&&<p className="w-full">You can mark this booking complete from {dateTime(b.endUtc,b.timezone)}{b.timezone?" ("+b.timezone+")":""}.</p>}
          <button className="btn-alt" onClick={()=>setLedger(b)}>Payments</button>
        </div></article>)}</div>
      {ledger&&<Ledger key={itemId(ledger)} booking={ledger} close={()=>setLedger(null)}/>}</section>}
    </>}
  </>;
}

function VenueEditor({item,done,close}){
  const [error,setError]=useState(""),[busy,setBusy]=useState(false);
  async function save(e){
    e.preventDefault();if(busy)return;const f=new FormData(e.currentTarget);setBusy(true);setError("");
    const parking={status:f.get("parking"),paid:f.get("paid")==="on",notes:f.get("notes").trim()};
    if(f.get("cars")!=="")parking.cars=Number(f.get("cars")); if(f.get("bikes")!=="")parking.bikes=Number(f.get("bikes"));
    const body={name:f.get("name").trim(),address:f.get("address").trim(),timezone:f.get("timezone").trim(),parking,photos:f.get("photos").split(/\r?\n/).map(s=>s.trim()).filter(Boolean)};
    body.area=f.get("area").trim();
    body.facilities=[...new Set(f.get("facilities").split(/\r?\n/).map(value=>value.trim()).filter(Boolean))];
    body.directoryListed=f.get("directoryListed")==="on";
    if(body.facilities.length>12||body.facilities.some(value=>value.length>60)){
      setError("Add up to 12 facilities, with at most 60 characters each.");setBusy(false);return;
    }
    if(body.photos.length>8||body.photos.some(s=>!s.startsWith("https://"))){setError("Add up to eight HTTPS photo URLs.");setBusy(false);return;}
    try{const v=await api(item?V+"/"+urlPart(itemId(item)):V,{method:item?"PUT":"POST",body});done(v.venue);}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  return <form className="card grid gap-3 sm:grid-cols-2" onSubmit={save}><h3 className="sm:col-span-2">{item?"Edit venue":"Add venue"}</h3>
    <label>Venue name<input name="name" defaultValue={item?.name} required maxLength={100}/></label><label>Address<input name="address" defaultValue={item?.address} required maxLength={300}/></label><label>Time zone<input name="timezone" defaultValue={item?.timezone||"Asia/Karachi"} required maxLength={100}/></label>
    <label>Area or neighbourhood<input name="area" defaultValue={item?.area} maxLength={120} placeholder="e.g. Gulshan-e-Iqbal"/></label>
    <label className="sm:col-span-2">Public facilities (one per line)<textarea name="facilities" defaultValue={(item?.facilities||[]).join("\n")} placeholder={"Floodlights\nChanging rooms"} maxLength={740}/></label>
    <label className="sm:col-span-2 flex items-start gap-2"><input className="mt-1 size-4 min-h-0" name="directoryListed" type="checkbox" defaultChecked={item?.directoryListed}/><span>List this venue on Explore venues <small className="block muted">Publishes its location, photos, facilities and active courts in the public directory. The direct booking link works either way.</small></span></label>
    <label>Parking<select name="parking" defaultValue={item?.parking?.status||"unavailable"}>{["available","limited","nearby","unavailable"].map(s=><option key={s}>{s}</option>)}</select></label>
    <label>Car capacity<input name="cars" type="number" min={0} max={10000} defaultValue={item?.parking?.cars}/></label><label>Bike capacity<input name="bikes" type="number" min={0} max={10000} defaultValue={item?.parking?.bikes}/></label>
    <label className="sm:col-span-2">Parking notes<textarea name="notes" maxLength={500} defaultValue={item?.parking?.notes}/></label>
    <label className="sm:col-span-2">Venue photo URLs (one HTTPS link per line)<textarea name="photos" defaultValue={(item?.photos||[]).join("\n")}/></label>
    <label className="flex items-center gap-2"><input className="m-0 size-4 min-h-0" name="paid" type="checkbox" defaultChecked={item?.parking?.paid}/>Paid parking</label>
    <div className="sm:col-span-2"><Notice error={error}/></div><div className="sm:col-span-2 flex gap-2"><button className="btn" disabled={busy}>Save venue</button><button type="button" className="btn-alt" disabled={busy} onClick={close}>Cancel</button></div></form>;
}

function Spaces({venue,close}){
  const path=V+"/"+urlPart(itemId(venue))+"/spaces";
  const [items,setItems]=useState([]),[work,setWork]=useState(null),[error,setError]=useState(""),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
  useEffect(()=>{const c=new AbortController();api(path,{signal:c.signal}).then(r=>{if(!c.signal.aborted)setItems(r.spaces||[]);}).catch(e=>{if(e.name!=="AbortError")setError(e.message);}).finally(()=>{if(!c.signal.aborted)setLoading(false);});return ()=>c.abort();},[path]);
  async function archive(v){if(busy||!confirm("Archive this space?"))return;setError("");setBusy(true);try{await api(path+"/"+urlPart(itemId(v)),{method:"DELETE"});setItems(list=>list.map(x=>itemId(x)===itemId(v)?{...x,active:false}:x));}catch(e){setError(e.message);}finally{setBusy(false);}}
  return <section className="card"><div className="flex flex-wrap items-center justify-between gap-3"><h2>Spaces: {venue.name}</h2><div className="flex gap-2"><button className="btn" onClick={()=>setWork({})}>New space</button><button className="btn-alt" onClick={close}>Close</button></div></div>
    <div className="mt-3"><Notice error={error}/></div>{loading&&<p role="status">Loading spaces…</p>}
    <div className="mt-3 grid gap-3">{items.map(s=><div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3" key={itemId(s)}><div><h3>{s.name}</h3><p>{s.type} · {money(s.hourlyRateMinor,s.currency)}/hr · {(s.sports||[]).join(", ")}</p></div>{s.active===false?<p>Archived</p>:<div className="flex gap-2"><button className="btn-alt" onClick={()=>setWork(s)}>Edit</button><button className="btn-alt" disabled={busy} onClick={()=>archive(s)}>Archive</button></div>}</div>)}</div>
    {work&&<SpaceEditor key={itemId(work)||"new"} path={path} item={work} done={s=>{setItems(xs=>replace(xs,s));setWork(null);}} close={()=>setWork(null)}/>}
  </section>;
}
function SpaceEditor({path,item,done,close}){
  const [error,setError]=useState(""),[busy,setBusy]=useState(false);
  const [schedule,setSchedule]=useState(()=>item.hours?.length?item.hours.map(h=>({day:h.day,start:h.start,end:h.end})):days.map((_,day)=>({day,start:9,end:23})));
  function change(i,k,v){setSchedule(rows=>rows.map((r,index)=>i===index?{...r,[k]:Number(v)}:r));}
  async function save(e){
    e.preventDefault();if(busy)return;const f=new FormData(e.currentTarget);setBusy(true);setError("");
    const body={name:f.get("name").trim(),type:f.get("type"),sports:f.get("sports").split(",").map(x=>x.trim()).filter(Boolean),minPlayers:Number(f.get("min")),maxPlayers:Number(f.get("max")),hourlyRateMinor:Math.round(Number(f.get("rate"))*100),currency:f.get("currency").trim().toUpperCase(),hours:schedule};
    try{const res=await api(itemId(item)?path+"/"+urlPart(itemId(item)):path,{method:itemId(item)?"PUT":"POST",body});done(res.space);}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  return <form className="mt-4 grid gap-3 rounded-lg border border-[var(--line)] p-4 sm:grid-cols-2" onSubmit={save}>
    <label>Name<input name="name" defaultValue={item.name} required maxLength={100}/></label><label>Type<select name="type" defaultValue={item.type||"indoor"}>{["indoor","outdoor","ground"].map(s=><option key={s}>{s}</option>)}</select></label>
    <label className="sm:col-span-2">Sports (comma-separated)<input name="sports" defaultValue={(item.sports||[]).join(", ")} placeholder="Cricket, Football" required/></label>
    <label>Minimum players<input name="min" type="number" min={1} max={10000} required defaultValue={item.minPlayers||1}/></label><label>Maximum players<input name="max" type="number" min={1} max={10000} required defaultValue={item.maxPlayers||12}/></label>
    <label>Hourly rate (major currency units)<input name="rate" type="number" min="0.01" max="10000000" step="0.01" required defaultValue={item.hourlyRateMinor===undefined?"":item.hourlyRateMinor/100}/></label><label>Currency<input name="currency" required maxLength={3} pattern="[A-Za-z]{3}" defaultValue={item.currency||"PKR"}/></label>
    <fieldset className="space-y-2 sm:col-span-2"><legend className="mb-2 font-bold">Opening hours (24-hour clock)</legend>{schedule.map((r,i)=><div className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-2" key={i}>
      <label>Day<select value={r.day} onChange={e=>change(i,"day",e.target.value)}>{days.map((d,k)=><option value={k} key={d}>{d}</option>)}</select></label><label>Opens<input aria-label={"Opening hour "+(i+1)} value={r.start} type="number" min={0} max={23} required onChange={e=>change(i,"start",e.target.value)}/></label><label>Closes<input aria-label={"Closing hour "+(i+1)} value={r.end} type="number" min={1} max={24} required onChange={e=>change(i,"end",e.target.value)}/></label><button type="button" className="btn-alt" disabled={schedule.length<=1} aria-label={"Remove window "+(i+1)} onClick={()=>setSchedule(rows=>rows.filter((_,k)=>i!==k))}>×</button>
      </div>)}<button type="button" className="btn-alt" disabled={schedule.length>=35} onClick={()=>setSchedule(rows=>[...rows,{day:0,start:9,end:23}])}>Add time window</button></fieldset>
    <div className="sm:col-span-2"><Notice error={error}/></div><div className="sm:col-span-2 flex gap-2"><button className="btn" disabled={busy}>Save space</button><button className="btn-alt" type="button" disabled={busy} onClick={close}>Cancel</button></div>
  </form>;
}

function Ledger({booking,close}){
  const route=B+"/"+urlPart(itemId(booking))+"/payments";
  const [data,setData]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[kind,setKind]=useState("advance");
  const pending=useRef(null);
  useEffect(()=>{const c=new AbortController();api(route,{signal:c.signal}).then(v=>{if(!c.signal.aborted)setData(v);}).catch(e=>{if(e.name!=="AbortError")setError(e.message);}).finally(()=>{if(!c.signal.aborted)setLoading(false);});return ()=>c.abort();},[route]);
  async function save(e){e.preventDefault();if(busy)return;const form=e.currentTarget,f=new FormData(form);setBusy(true);setError("");
    const body={kind,method:f.get("method"),amountMinor:Math.round(Number(f.get("amount"))*100)};
    const reference=f.get("reference").trim(),reason=f.get("reason")?.trim();if(reference)body.reference=reference;if(reason)body.reason=reason;
    const signature=JSON.stringify(body);if(pending.current?.signature!==signature)pending.current={signature,key:requestKey()};
    try{await api(route,{body,key:pending.current.key});pending.current=null;form.reset();
      try{setData(await api(route));}catch{setData(null);setError("The entry was recorded. Close and reopen to reload the ledger.");}
    }catch(e){setError(e.message);}finally{setBusy(false);}
  }
  const t=data?.totals;
  return <section className="card mt-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2>Payments · {booking.reference}</h2><button className="btn-alt" onClick={close}>Close</button></div>
    <p className="mt-2">Record money already received or returned outside the app. This does not transfer money.</p>
    <div className="mt-3"><Notice error={error}/></div>{loading&&<p role="status">Loading payment history…</p>}
    {t&&<><div className="mt-4 grid gap-2 sm:grid-cols-3">{[["Quote",t.quotedMinor],["Received",t.receivedMinor],["Refunded",t.refundedMinor],["Net",t.netMinor],["Due",t.dueMinor],["Credit",t.creditMinor]].map(([k,v])=><div className="rounded-lg border border-[var(--line)] p-3" key={k}><p>{k}</p><strong>{money(v,t.currency)}</strong></div>)}</div>
      <div className="mt-3 grid gap-2">{(data.entries||[]).map((x,i)=><div className="border-t border-[var(--line)] pt-2" key={itemId(x)||i}><strong className="capitalize">{x.kind}</strong> · {money(x.amountMinor,t.currency)} · {x.method?.replaceAll("_"," ")} {x.reference&&<span>· {x.reference}</span>}{x.reason&&<span> · {x.reason}</span>}</div>)}</div>
      {data.nextCursor&&<button className="btn-alt mt-3" disabled={busy} onClick={async()=>{setBusy(true);setError("");try{const page=await api(route+"?after="+urlPart(data.nextCursor));setData(old=>({...page,entries:[...old.entries,...page.entries]}));}catch(e){setError(e.message);}finally{setBusy(false);}}}>Load more payment entries</button>}
      <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={save}><label>Entry type<select value={kind} onChange={e=>setKind(e.target.value)}><option value="advance">Advance</option><option value="final">Final payment</option><option value="refund">Refund</option></select></label>
        <label>Method<select name="method"><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="online_transfer">Online transfer</option></select></label><label>Amount ({t.currency})<input name="amount" type="number" min="0.01" step="0.01" required/></label>
        <label>Reference (optional)<input name="reference" maxLength={100}/></label>{kind==="refund"&&<label className="sm:col-span-2">Refund reason<input name="reason" required maxLength={300}/></label>}<button className="btn" disabled={busy}>{busy?"Recording…":"Record entry"}</button>
      </form></>}
  </section>;
}
