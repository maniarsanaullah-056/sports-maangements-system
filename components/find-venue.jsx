"use client";
import { useRouter } from "next/navigation";
export function FindVenue() {
  const router=useRouter();
  function submit(e){e.preventDefault(); const value=new FormData(e.currentTarget).get("slug").trim().toLowerCase(); if(value)router.push("/book/"+encodeURIComponent(value));}
  return <form className="mt-7 flex max-w-lg flex-wrap items-end gap-2" onSubmit={submit}><label className="min-w-40 flex-1">Venue business slug<input name="slug" placeholder="e.g. city-sports" pattern="[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*" maxLength={64} required/></label><button className="btn">Find slots</button></form>;
}
