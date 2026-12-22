import Link from "next/link";
import { SiteHeader, SiteFooter } from "../components/site-chrome";
import { Discovery } from "../components/discovery";

const steps = [
  ["01", "Choose your court", "Compare indoor courts, outdoor spaces, and grounds by sport, rate, and group size."],
  ["02", "Pick a time", "Check availability for your date and book as a guest. No account needed."],
  ["03", "Track your booking", "Use your booking reference and phone number to check its status."],
];

export default function Home() {
  return <>
    <SiteHeader />
    <main>
      <section className="hero">
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <p className="kicker">Sports venue booking</p>
            <h1>Find your court.<br /><em>Make it game time.</em></h1>
            <p className="hero-description">Browse indoor courts, outdoor spaces and grounds by area. Compare facilities and rates before you choose a time.</p>
            <div className="hero-actions"><Link className="btn" href="/venues">Explore venues</Link><a className="btn-alt" href="#browse-courts">Browse courts and grounds</a></div>
          </div>
          <div className="court-art" aria-hidden="true">
            <svg viewBox="0 0 560 390" fill="none">
              <defs>
                <pattern id="turf" width="80" height="390" patternUnits="userSpaceOnUse"><path d="M0 0h40v390H0z" fill="#caff87" fillOpacity=".08"/></pattern>
                <linearGradient id="pitch" x2="1" y2="1"><stop stopColor="#345b43"/><stop offset="1" stopColor="#112b25"/></linearGradient>
                <radialGradient id="ball"><stop stopColor="#eefca5"/><stop offset="1" stopColor="#a6ed5c"/></radialGradient>
              </defs>
              <rect width="560" height="390" rx="23" fill="url(#pitch)"/>
              <rect x="16" y="16" width="528" height="358" rx="11" fill="url(#turf)"/>
              <g stroke="#d1f0ae" strokeOpacity=".65" strokeWidth="2">
                <rect x="36" y="39" width="488" height="312" rx="4"/>
                <path d="M280 39v312M36 113h83v164H36m488-164h-83v164h83M36 156h32v78H36m488-78h-32v78h32"/>
                <circle cx="280" cy="195" r="58"/><path d="M119 153a54 54 0 0 1 0 84m322-84a54 54 0 0 0 0 84"/>
              </g>
              <path d="M141 287c64-88 136-54 210-93 28-15 58-39 71-84" stroke="#defa92" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 12"/>
              <circle cx="422" cy="109" r="21" stroke="#cffa8b" opacity=".5"/><circle cx="422" cy="109" r="10" fill="url(#ball)"/>
            </svg>
            <div className="court-caption"><span>THE PITCH</span><span>INDOOR / OUTDOOR</span></div>
          </div>
        </div>
      </section>
      <section className="wrap home-steps home-discovery" id="browse-courts" aria-labelledby="browse-title">
        <p className="kicker">Start with the venue</p>
        <h2 id="browse-title">Courts and grounds to explore</h2>
        <p className="discovery-lede">Check the area, court types, photos and facilities. Pick a venue to check its actual opening slots.</p>
        <Discovery preview />
      </section>
      <section className="wrap home-steps" id="how-to-book" aria-labelledby="booking-steps">
        <p className="kicker">Your game, in three steps</p>
        <h2 id="booking-steps">From court to kickoff.</h2>
        <div className="steps-grid">{steps.map(([number, title, copy]) =>
          <article className="card step-card" key={number}><span className="step-number">{number}</span><h3>{title}</h3><p>{copy}</p></article>
        )}</div>
      </section>
    </main>
    <SiteFooter />
  </>;
}
