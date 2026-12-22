import { SiteHeader, SiteFooter } from "../../../components/site-chrome";
import { GuestBooking } from "../../../components/guest-booking";

export default async function Page({params,searchParams}) {
  const {slug}=await params;
  const {venue}=await searchParams;
  const venueId=typeof venue==="string"&&/^[a-f0-9]{24}$/i.test(venue)?venue:"";
  return <><SiteHeader/><GuestBooking key={slug+":"+venueId} slug={slug} venueId={venueId}/><SiteFooter/></>;
}
