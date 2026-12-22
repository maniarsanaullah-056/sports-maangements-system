import { SiteHeader, SiteFooter } from "../../components/site-chrome";
import { Discovery } from "../../components/discovery";

export const metadata={title:"Explore venues | Sports Management",description:"Browse sports venues by area and compare courts and facilities before booking."};

export default async function Venues({searchParams}) {
  const {q,type}=await searchParams;
  const query=typeof q==="string"?q.trim().slice(0,100):"";
  const kind=["indoor","outdoor","ground"].includes(type)?type:"";
  return <><SiteHeader/><main className="wrap shell">
    <section className="booking-header"><div><p className="kicker">Venue directory</p><h1>Explore venues</h1><p className="mt-3">Find a court in your area. Compare facilities and rates before checking a slot.</p></div></section>
    <Discovery key={query+":"+kind} initialQuery={query} initialType={kind}/>
  </main><SiteFooter/></>;
}
