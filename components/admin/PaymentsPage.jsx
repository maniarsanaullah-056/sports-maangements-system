'use client';
import {useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {AdminPage} from './AdminPage';
import {AdminList} from './AdminList';
import {FinancePicker} from './FinancePicker';
import {Input,Check} from './ManagementFields';
import {Dialog} from '@/components/ui/Dialog';
import {Button} from '@/components/ui/Button';
import {api} from '@/lib/api';
import {useToast} from '@/components/ui/Toast';
import {datePKT,money,statusLabel} from '@/lib/format';
import {methods,paymentForm,refundForm,paymentPayload,paymentAllowed,refundAllowed} from '@/lib/validators/finance';
const options=values=>values.map(value=>({value,label:statusLabel(value)}));
function TransactionForm({row,refund,onSaved,onBack}){
 const form=useForm({resolver:zodResolver(refund?refundForm:paymentForm),defaultValues:refund?{amount:row.refundDue||0,method:'cash',reason:''}:{amount:row.balanceDue||0,method:'cash',reference:'',date:datePKT(),allowOverpayment:false}}),toast=useToast();
 async function save(values){if(refund?!refundAllowed(values,row):!paymentAllowed(values,row)){form.setError('amount',{message:refund?'Refund cannot exceed net paid.':'Payment exceeds balance or booking is cancelled.'});return;}try{await api(refund?'/admin/refunds':'/admin/payments',{method:'POST',body:refund?{...values,bookingId:row.bookingId||row.id}:paymentPayload(values,row)});toast(refund?'Refund recorded.':'Payment recorded.');onSaved();}catch(e){toast(e.message,'error')}}
 return <form onSubmit={form.handleSubmit(save)} className="mt-4 space-y-4"><div className="bg-canvas p-3 rounded-xl"><p className="font-bold">{row.bookingCode} · {row.customer?.name}</p><p>Paid {money(row.netPaid)} · Balance {money(row.balanceDue)} · Refund due {money(row.refundDue)}</p><Button variant="secondary" onClick={onBack}>Change selection</Button></div><Input form={form} name="amount" label="Amount (PKR)" type="number" min="1" required/><Input form={form} name="method" label="Method" options={options(methods)} required/>{refund?<Input form={form} name="reason" label="Reason" textarea required/>:<><Input form={form} name="date" label="Payment date" type="date" max={datePKT()} required/><Input form={form} name="reference" label="Reference (optional)"/><Check form={form} name="allowOverpayment" label="Explicitly allow payment over the balance"/></>}<Button type="submit" loading={form.formState.isSubmitting} disabled={!refund&&row.status==='cancelled'||refund&&row.netPaid<=0}>{refund?'Record refund':'Record payment'}</Button></form>
}
export function PaymentsPage(){
 const [mode,setMode]=useState(null),[row,setRow]=useState(null);
 return <AdminPage title="Payments & refunds" description="Record immutable payment history and refunds. Balances are calculated by the server."><AdminList path="/admin/payments" filters={[{key:'type',label:'Type',options:options(['advance','final','refund'])},{key:'method',label:'Method',options:options(methods)},{key:'from',label:'From',type:'date'},{key:'to',label:'To',type:'date'}]} columns={['Booking','Invoice','Date','Type','Method','Amount','Reference / Reason']} extra={()=> <><Button onClick={()=>{setMode('payment');setRow(null)}}>Add payment</Button><Button variant="secondary" onClick={()=>{setMode('refund');setRow(null)}}>Add refund</Button></>} renderRow={r=>[r.bookingCode,r.invoiceNumber||'—',r.date,statusLabel(r.type),statusLabel(r.method),money(r.amount),r.reason||r.reference||'—']}>{resource=>mode&&<Dialog title={mode==='refund'?'Record refund':'Add payment'} onClose={()=>{setMode(null);setRow(null)}}>{row?<TransactionForm key={row.id} row={row} refund={mode==='refund'} onBack={()=>setRow(null)} onSaved={()=>{setMode(null);setRow(null);resource.refresh()}}/>:<FinancePicker onSelect={setRow}/>}</Dialog>}</AdminList></AdminPage>
}
