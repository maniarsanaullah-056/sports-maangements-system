import {notFound} from 'next/navigation';
import BookingsTable from '@/components/admin/BookingsTable';
import {statuses} from '@/lib/admin/operations';
export default async function BookingStatus({params}){const {status}=await params;if(!statuses.includes(status))notFound();return <BookingsTable fixedStatus={status} key={status}/>}
