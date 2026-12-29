'use client';
import {useState} from 'react';
import {AdminPage} from './AdminPage';
import {AdminList} from './AdminList';
import {Button} from '@/components/ui/Button';
import {Dialog} from '@/components/ui/Dialog';
import {money,statusLabel} from '@/lib/format';
export function CustomersPage(){
 const [row,setRow]=useState(null);
 return <AdminPage title="Customers" description="Search guest customers and inspect their booking and payment history."><AdminList path="/admin/customers" columns={['Name','Phone','Bookings','Net paid','Balance due','Refund due','Action']} renderRow={c=>[c.name,c.phone,c.totalBookings,money(c.netPaid),money(c.balanceDue),money(c.refundDue),<Button key="history" onClick={()=>setRow(c)} variant="secondary">History</Button>]}>{()=>row&&<Dialog title={row.name} drawer onClose={()=>setRow(null)}><div className="space-y-3"><p>{row.phone} · {row.email}</p><p className="font-bold">Net paid {money(row.netPaid)} · Balance {money(row.balanceDue)} · Refund due {money(row.refundDue)}</p>{row.bookings?.map(b=><article key={b.id} className="card p-4"><p className="font-bold">{b.bookingCode}</p><p>{b.date} · {b.venueName} · {b.sportName}</p><p>{statusLabel(b.status)} · {statusLabel(b.paymentStatus)}</p><p>Total {money(b.breakdown.total)} · Paid {money(b.netPaid)} · Due {money(b.balanceDue)}</p></article>)}</div></Dialog>}</AdminList></AdminPage>
}
