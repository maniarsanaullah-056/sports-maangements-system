import Link from 'next/link';
import { HomeCatalog } from '@/components/client/PublicData';
import { ArrowDownRight, CalendarDays, CircleCheck, MapPin, Timer, ShieldCheck } from 'lucide-react';
const steps = [
  {icon:MapPin, number:'01', title:'Choose your venue', description:'Find a court or ground that suits your sport.'},
  {icon:CalendarDays, number:'02', title:'Pick your time', description:'Choose available half-hour slots and plan your game.'},
  {icon:CircleCheck, number:'03', title:'Get your booking code', description:'Keep your code to track your booking and payment status.'},
];
export default function Home() {
  return <>
    <section className="pitch relative overflow-hidden text-white">
      <div aria-hidden="true" className="pitch-pattern absolute inset-0 pointer-events-none"/>
      <div className="shell relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.05fr_.95fr]">
        <div><span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-2 text-xs tracking-widest uppercase font-bold"><span className="size-2 bg-field rounded-full"/>Your game starts here</span>
          <h1 className="mt-7 text-5xl sm:text-6xl lg:text-7xl font-black tracking-[-.06em] leading-[.98]">Make time<br/>for <span className="text-field">the game.</span></h1>
          <p className="text-white/75 mt-6 max-w-lg text-lg leading-relaxed">Discover courts and grounds, pick a time that works, and manage your booking from start to finish.</p>
          <Link href="/venues" className="inline-flex items-center gap-2 rounded-xl bg-field text-navy px-6 py-4 mt-8 font-bold transition hover:bg-white">Explore venues <ArrowDownRight size={19}/></Link>
        </div>
        <div className="relative min-w-0 aspect-[5/3] sm:aspect-[4/3] rounded-[2rem] border border-white/15 bg-[#153e31] overflow-hidden shadow-2xl" aria-hidden="true">
          <div className="absolute inset-5 rounded-2xl border-2 border-white/55"/>
          <div className="absolute top-5 bottom-5 left-1/2 border-l-2 border-white/55"/>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-1/3 aspect-square rounded-full border-2 border-white/55"/>
          <div className="absolute top-1/2 -translate-y-1/2 left-5 w-1/5 h-1/2 border-2 border-l-0 border-white/55 rounded-r-xl"/>
          <div className="absolute top-1/2 -translate-y-1/2 right-5 w-1/5 h-1/2 border-2 border-r-0 border-white/55 rounded-l-xl"/>
          <div className="absolute size-4 rounded-full top-[42%] left-[37%] bg-field shadow-[0_0_22px_#a3f45b]"/>
          <div className="absolute size-3 rounded-full top-[64%] left-[65%] bg-white shadow-lg"/>
          <div className="absolute bottom-8 left-8 right-8 flex items-center justify-between gap-4 rounded-2xl border border-white/20 bg-navy/90 px-4 py-4 backdrop-blur"><div><p className="text-xs font-bold text-field uppercase tracking-widest">Built for every game</p><p className="mt-1 text-sm font-semibold">One venue, one playing space.</p></div><Timer className="text-field shrink-0" size={28}/></div>
        </div>
      </div>
    </section>
    <HomeCatalog/>
    <section id="how-it-works" className="shell py-16 md:py-20 scroll-mt-20">
      <p className="text-emerald-700 uppercase tracking-widest text-xs font-bold">Simple booking</p><h2 className="text-3xl md:text-4xl font-black mt-2 tracking-tight">Three steps to your game.</h2>
      <div className="grid gap-4 mt-8 md:grid-cols-3">{steps.map(({icon:Icon,number,title,description})=><article className="card p-6" key={number}><div className="flex justify-between items-center"><span className="size-12 grid place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Icon size={24}/></span><span className="font-black text-2xl text-slate-300">{number}</span></div><h3 className="text-xl font-bold mt-5">{title}</h3><p className="text-muted mt-2 leading-relaxed">{description}</p></article>)}</div>
      <div className="mt-8 flex items-center gap-3 text-sm text-muted"><ShieldCheck className="text-emerald-700 shrink-0" size={22}/>No client account needed. Booking prices and availability are checked by the server.</div>
    </section>
  </>;
}
