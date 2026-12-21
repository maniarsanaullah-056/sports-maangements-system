"use client";

import { useRef, useState } from "react";
import { api, money } from "../lib/api";
import { collectionQuery } from "../lib/collections.mjs";
import { Notice, Status } from "./common";

export function Collections(){
  const today = new Date().toISOString().slice(0, 10);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  async function run(event){
    event.preventDefault();
    if (inFlight.current) return;
    setError("");
    const inputs = new FormData(event.currentTarget);
    try {
      const p = collectionQuery(inputs.get("from"), inputs.get("through"));
      inFlight.current = true;
      setBusy(true);
      setReport(await api("/workspace/overview/collections?" + p));
    } catch(e) {
      setError(e.message);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return <section className="card mt-5">
    <h2>Collections</h2>
    <p className="mt-2">Payments already received or refunded outside the app. Dates use UTC and include both days you select.</p>
    <form className="my-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={run}>
      <label>From date<input name="from" type="date" defaultValue={today} required/></label>
      <label>Through date<input name="through" type="date" defaultValue={today} required/></label>
      <button className="btn" disabled={busy}>{busy ? "Loading report." : "Apply collection dates"}</button>
    </form>
    <Notice error={error}/>
    {report && <div aria-live="polite" className="mt-4 grid gap-4">
      <h3>{report.from.slice(0, 10)} through {new Date(Date.parse(report.to) - 1).toISOString().slice(0, 10)} UTC</h3>
      {report.totals.length ? report.totals.map(row => <div className="grid gap-2 sm:grid-cols-3" key={row.currency}>
        {[["Received",row.receivedMinor],["Refunded",row.refundedMinor],["Net collections",row.netMinor]].map(([label,v]) => <div className="rounded-lg border border-[var(--line)] p-3" key={label}><p>{label} ({row.currency})</p><strong>{money(v,row.currency)}</strong></div>)}
      </div>) : <p>No payment entries in this period.</p>}
      {report.methods.length > 0 && <div><h3>Payment methods</h3><ul className="mt-2 grid gap-2">{report.methods.map(row => <li key={row.currency+":"+row.method} className="rounded-lg border border-[var(--line)] p-3"><strong className="capitalize">{row.method.replaceAll("_"," ")}</strong><p>Received {money(row.receivedMinor,row.currency)} / Refunded {money(row.refundedMinor,row.currency)} / Net {money(row.netMinor,row.currency)}</p></li>)}</ul></div>}
      <div><h3>Bookings by status</h3><div className="mt-2 flex flex-wrap gap-3">{Object.entries(report.bookingsByStatus).map(([status,n]) => <span key={status}><Status value={status}/> {n}</span>)}</div>{!Object.keys(report.bookingsByStatus).length && <p>No bookings start in this period.</p>}</div>
    </div>}
  </section>;
}
