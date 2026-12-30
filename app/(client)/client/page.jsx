import { SportsHero } from '@/components/client/SportsHero';
import { HomeCatalog } from '@/components/client/PublicData';
import { CalendarDays, CircleCheck, MapPin, ShieldCheck } from 'lucide-react';
const steps = [
  {icon:MapPin, number:'01', title:'Choose your venue', description:'Find a court or ground that suits your sport.'},
  {icon:CalendarDays, number:'02', title:'Pick your time', description:'Choose available half-hour slots and plan your game.'},
  {icon:CircleCheck, number:'03', title:'Get your booking code', description:'Keep your code to track your booking and payment status.'},
];
export default function Home() {
  return <>
    <SportsHero client/>
    <HomeCatalog/>
    <section id="how-it-works" className="shell py-16 md:py-20 scroll-mt-20">
      <p className="text-emerald-700 uppercase tracking-widest text-xs font-bold">Simple booking</p><h2 className="text-3xl md:text-4xl font-black mt-2 tracking-tight">Three steps to your game.</h2>
      <div className="grid gap-4 mt-8 md:grid-cols-3">{steps.map(({icon:Icon,number,title,description})=><article className="card p-6" key={number}><div className="flex justify-between items-center"><span className="size-12 grid place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Icon size={24}/></span><span className="font-black text-2xl text-slate-300">{number}</span></div><h3 className="text-xl font-bold mt-5">{title}</h3><p className="text-muted mt-2 leading-relaxed">{description}</p></article>)}</div>
      <div className="mt-8 flex items-center gap-3 text-sm text-muted"><ShieldCheck className="text-emerald-700 shrink-0" size={22}/>No client account needed. Booking prices and availability are checked by the server.</div>
    </section>
  </>;
}
