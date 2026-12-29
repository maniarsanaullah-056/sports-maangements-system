import { z } from 'zod';
export const bookingStatus = z.enum(['pending','confirmed','completed','cancelled']);
export const paymentStatus = z.enum(['unpaid','partial','paid','refund_due']);
export const paymentMethod = z.enum(['cash','bank_transfer','jazzcash','easypaisa']);
export const wholePKR = z.number().int().nonnegative();
export const slotMinute = z.number().int().min(0).max(1800).multipleOf(30);
export const bookingDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(date => {
  const t = new Date(date + 'T00:00:00Z');
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0,10) === date;
}, 'Choose a valid date.');
export const credentials = z.object({email:z.string().trim().email(), password:z.string().min(1,'Enter your password.')});
export const slotRange = z.object({date:bookingDate,startMin:slotMinute,endMin:slotMinute}).refine(v=>v.startMin<v.endMin,{path:['endMin'],message:'End time must be after start time.'});
