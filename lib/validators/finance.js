import {z} from 'zod';
import {bookingDate} from './index.js';
const id=z.string().regex(/^[a-f0-9]{24}$/i),amount=z.number().int().min(1).max(1000000000);
export const methods=['cash','bank_transfer','jazzcash','easypaisa'];
export const paymentStatuses=['unpaid','partial','paid','refund_due'];
export const paymentForm=z.object({amount,method:z.enum(methods),reference:z.string().trim().max(100),date:bookingDate,allowOverpayment:z.boolean()});
export const refundForm=z.object({amount,method:z.enum(methods),reason:z.string().trim().min(1).max(1000)});
export const expenseForm=z.object({title:z.string().trim().min(1).max(120),category:z.string().trim().min(1).max(80),amount,date:bookingDate,venueId:z.union([id,z.literal('')]).transform(v=>v||null),note:z.string().trim().max(2000)});
export function paymentPayload(values,selection){return {...values,...(selection.invoiceNumber?{invoiceNumber:selection.invoiceNumber}:{bookingId:selection.id})}}
export function paymentAllowed(values,selection){return selection.status!=='cancelled'&&(values.amount<=selection.balanceDue||values.allowOverpayment);}
export const refundAllowed=(values,row)=>values.amount<=row.netPaid;
