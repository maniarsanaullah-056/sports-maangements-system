import {Header} from "../../../components/common";
import {GuestBooking} from "../../../components/guest-booking";
export default async function Page({params}) {
 const {slug}=await params;
 return <><Header/><GuestBooking key={slug} slug={slug}/></>;
}
