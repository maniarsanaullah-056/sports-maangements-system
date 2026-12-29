import BookingWizard from '@/components/client/BookingWizard';
import {AdminPage} from '@/components/admin/AdminPage';
export const metadata={title:'Manual booking'};
export default function ManualBooking(){return <AdminPage title="Manual booking" description="Create a walk-in or phone reservation using server-verified availability and prices."><BookingWizard adminMode/></AdminPage>}
