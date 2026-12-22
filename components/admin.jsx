
"use client";
import { useEffect, useState } from "react";
import { api, loadSession, dateTime } from "../lib/api";
import { Header, Notice, Status } from "./common";
import { Owner } from "./owner";
import {BusinessActions} from "./business-actions";

export function Admin() {
  const [session,setSession]=useState(null),[checking,setChecking]=useState(true),[mode,setMode]=useState("login"),[error,setError]=useState(""),[notice,setNotice]=useState(""),[saving,setSaving]=useState(false);
  useEffect(()=>{let alive=true;
    loadSession().then(x=>{if(alive)setSession(x.user);}).catch(e=>{if(alive&&e.status!==401)setError(e.message);}).finally(()=>{if(alive)setChecking(false);});
    return ()=>{alive=false;};
  },[]);
  async function submit(e){e.preventDefault();if(saving)return;const f=new FormData(e.currentTarget);setSaving(true);setError("");setNotice("");
    try {
      if(mode==="login"){const x=await api("/auth/login",{body:{email:f.get("email").trim(),password:f.get("password"),...(f.get("otp")?.trim()?{otp:f.get("otp").trim()}:{})}});setSession(x.user);}
      else{await api(mode==="reset"?"/auth/password-reset/complete":"/auth/owner-invite/accept",{body:{token:f.get("token").trim(),password:f.get("password")}});setMode("login");setNotice(mode==="reset"?"Password changed. Sign in with your new password.":"Invite accepted. Sign in with your new password.");}
    }catch(e){setError(e.message);}finally{setSaving(false);}
  }
  async function logout(){setSaving(true);setError("");try{await api("/auth/logout",{body:{}});setSession(null);}catch(e){setError(e.message);}finally{setSaving(false);}}
  return <><Header>{session?<button className="btn-alt" onClick={logout} disabled={saving}>Sign out</button>:<span className="muted">Staff access</span>}</Header>
    {checking?<main className="wrap shell" role="status">Checking your session…</main>:session?
      <main className="wrap shell workspace-shell"><Notice error={error}/>{session.role==="super_admin"?<Platform/>:<Owner key={session.tenantId}/>}</main>:
      <main className="wrap shell"><div className="card staff-card mx-auto max-w-md"><div className="kicker">Staff access</div><h2>{mode==="login"?"Sign in":mode==="reset"?"Reset owner password":"Accept owner invite"}</h2>
      <form key={mode} onSubmit={submit} className="mt-5 grid gap-4">
        {mode==="login"?<label>Email<input autoComplete="username" name="email" type="email" required/></label>:<label>{mode==="reset"?"Reset token":"Invite token"}<input name="token" autoComplete="off" required/></label>}
        <label>Password<input autoComplete={mode==="login"?"current-password":"new-password"} type="password" name="password" minLength={mode==="login"?1:12} maxLength={128} required/></label>
        {mode==="login"&&<label>Authenticator code (if enabled)<input name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}"/></label>}
        <Notice error={error} success={notice}/><button className="btn" disabled={saving}>{saving?"Please wait…":mode==="login"?"Sign in":mode==="reset"?"Reset password":"Activate owner"}</button>
      </form><button className="btn-alt mt-3" onClick={()=>{setMode(mode==="login"?"invite":"login");setError("");setNotice("");}} disabled={saving}>{mode==="login"?"I have an owner invite":"Back to sign in"}</button>{mode==="login"&&<button className="btn-alt mt-3" onClick={()=>{setMode("reset");setError("");setNotice("");}}>Use owner reset token</button>}</div></main>}
  </>;
}

function Platform() {
  const [data,setData]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[invite,setInvite]=useState(null),[load,setLoad]=useState(true);
  async function overview(signal){
    try{return await api("/platform/overview",{signal});}
    catch(e){if(e.status!==404)throw e;return api("/platform/businesses",{signal});}
  }
  useEffect(()=>{const c=new AbortController();overview(c.signal).then(u=>{if(!c.signal.aborted)setData(u);}).catch(e=>{if(e.name!=="AbortError")setError(e.message);}).finally(()=>{if(!c.signal.aborted)setLoad(false);});return ()=>c.abort();},[]);
  async function add(e){
    e.preventDefault();if(busy)return;const form=e.currentTarget, f=new FormData(form);setBusy(true);setError("");setInvite(null);
    try{
      const result=await api("/platform/businesses",{body:{name:f.get("name").trim(),slug:f.get("slug").trim().toLowerCase(),email:f.get("email").trim()}});
      setInvite(result);form.reset();
      try {setData(await overview());}catch{setError("Business created. Refresh the list to see it.");}
    }catch(e){setError(e.message);}finally{setBusy(false);}
  }
  return <><div className="workspace-heading"><div><div className="kicker">Super Admin</div><h1>Platform overview</h1><p className="mt-3">Manage business accounts and review usage.</p></div></div>{data?.totals&&<div className="platform-metrics mt-5 grid gap-3 sm:grid-cols-4">{[["Businesses",data.totals.businessCount],["Active businesses",data.totals.activeBusinessCount],["Venues",data.totals.venueCount],["Bookings",data.totals.bookingCount]].map(([k,v])=><div className="card" key={k}><p>{k}</p><h2>{v}</h2></div>)}</div>}
    <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1fr]"><section className="card"><h2>Businesses</h2><div className="mt-4 space-y-3">
    {load?<p role="status">Loading businesses…</p>:data?.businesses?.length?data.businesses.map(b=><div className="rounded-lg border border-[var(--line)] p-3" key={b.id||b._id}><div className="flex justify-between gap-3"><h3>{b.name}</h3><Status value={b.status}/></div><a className="mt-1 inline-block underline" href={"/book/"+encodeURIComponent(b.slug)}>Open booking page</a>{b.bookingCount!==undefined&&<p className="mt-2">{b.venueCount} venues · {b.bookingCount} bookings · {b.pendingCount} pending</p>}{b.lastActivityAt&&<p>Last active {dateTime(b.lastActivityAt)}</p>}<BusinessActions business={b} refreshed={async()=>setData(await overview())}/></div>):<p>No business accounts found.</p>}</div>
    </section><section className="card"><h2>Add a business</h2><form className="mt-4 grid gap-3" onSubmit={add}><label>Business name<input name="name" maxLength={100} required/></label><label>Public slug<input name="slug" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={64} required/></label><label>Owner email<input name="email" type="email" required/></label><button className="btn" disabled={busy}>{busy?"Creating…":"Create and invite owner"}</button><Notice error={error}/></form>
    {invite?.inviteToken&&<div className="success mt-4"><strong>Share this token privately with the owner:</strong><code className="mt-1 block break-all">{invite.inviteToken}</code><p>It must be entered on the Accept owner invite screen.</p></div>}</section></div></>;
}
