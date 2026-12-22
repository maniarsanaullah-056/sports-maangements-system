"use client";
import { useRouter } from "next/navigation";

export function FindVenue() {
  const router = useRouter();
  function submit(event) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get("slug").trim().toLowerCase();
    if (code) router.push("/book/" + encodeURIComponent(code));
  }
  return <form className="venue-finder" onSubmit={submit}>
    <label>Venue code<input name="slug" placeholder="e.g. city-sports" pattern="[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*" maxLength={64} required /></label>
    <button className="btn">Find slots <span aria-hidden="true">↗</span></button>
    <p>Use the code your venue shared, or open its booking link directly.</p>
  </form>;
}
