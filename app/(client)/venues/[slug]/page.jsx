import VenueDetail from '@/components/client/VenueDetail';
export async function generateMetadata({params}){const {slug}=await params;return {title:slug.replaceAll('-',' ').replace(/^./,s=>s.toUpperCase()),description:'Venue photos, weekly opening hours, sports, hourly rates and rental equipment.'}}
export default async function VenuePage({params}){const {slug}=await params;return <div className="shell py-8"><VenueDetail slug={slug}/></div>}
