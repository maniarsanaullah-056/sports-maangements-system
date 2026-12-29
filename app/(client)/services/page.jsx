import Services from '@/components/client/Services';
export const metadata={title:'Services',description:'Discover the sports and venue services currently offered.'};
export default function ServicesPage(){return <><section className="pitch text-white py-14"><div className="shell"><p className="text-field uppercase tracking-widest text-xs font-bold">Make your game better</p><h1 className="text-5xl font-black mt-3">Our services.</h1><p className="text-white/70 mt-3">Discover services available for your next game.</p></div></section><section className="shell py-12"><Services/></section></>}
