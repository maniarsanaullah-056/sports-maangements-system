"use client";
import {useState} from "react";
import {api,dateTime,urlPart} from "../lib/api";
import {Notice} from "./common";
export function BusinessActions({business,refreshed}){
 const path="/platform/businesses/"+urlPart(business.id||business._id);
 const [info,setInfo]=useState(null),[token,setToken]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function action(mode){
  if(busy)return;
  if(mode==="status"&&!confirm("Change business access? The owner will be signed out."))return;
  if(mode==="reset"&&!confirm("Generate a private password reset token for the owner?"))return;
  setBusy(true);setError("");setToken(null);
  try{
   if(mode==="load")setInfo(await api(path));
   else if(mode==="reset")setToken(await api(path+"/owner-password-reset",{body:{}}));
   else{
    const r=await api(path+"/status",{method:"PUT",body:{status:business.status==="active"?"suspended":"active"}});
    setInfo(x=>({...x,business:{...x.business,...r.business}}));
    try{await refreshed();}catch{setError("Status saved; reload the overview to see updated totals.");}
   }
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }
 return <div className="mt-3"><button className="btn-alt" disabled={busy} onClick={()=>info?(setInfo(null),setToken(null)):action("load")}>{info?"Close activity":"View business activity"}</button>
  {info&&<div className="my-3 space-y-2"><p>{info.totalVenues} venues · Last active {dateTime(info.business.lastActivityAt)}</p><ul>{info.venues.map(v=><li key={v.id}>{v.name} ({v.active?"active":"archived"})</li>)}</ul><ul>{Object.entries(info.bookingsByStatus).map(([s,n])=><li key={s}>{s.replaceAll("_"," ")}: {n}</li>)}</ul>
   <div className="flex flex-wrap gap-2"><button className="btn-alt" disabled={busy} onClick={()=>action("status")}>{info.business.status==="active"?"Suspend business":"Activate business"}</button><button className="btn-alt" disabled={busy||info.business.status!=="active"} onClick={()=>action("reset")}>Generate owner reset token</button></div>
   {token?.token&&<div className="success">Share privately. Expires {dateTime(token.expiresAt)}.<code className="block break-all">{token.token}</code></div>}
  </div>}<Notice error={error}/></div>;
}
