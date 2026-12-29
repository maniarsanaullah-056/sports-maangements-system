import {z} from 'zod';
import {bookingDate,slotMinute} from './index.js';
const id=z.string().regex(/^[a-f0-9]{24}$/i);
const shape={venueId:id,date:bookingDate,startMin:slotMinute.max(1770),endMin:slotMinute.min(30)};
const ordered=(v,ctx)=>{if(v.endMin<=v.startMin)ctx.addIssue({code:'custom',path:['endMin'],message:'End time must be after start.'});};
export const rescheduleForm=z.object(shape).superRefine(ordered);
export const blockForm=z.object({...shape,title:z.string().trim().min(1).max(120),reason:z.string().trim().max(1000).optional(),type:z.enum(['maintenance','holiday'])}).superRefine(ordered);
export const cancellationForm=z.object({status:z.literal('cancelled'),reason:z.string().trim().max(1000).optional(),cancellationFee:z.number().int().min(0).max(1000000000).optional()}).refine(v=>v.cancellationFee===undefined||Boolean(v.reason),{path:['reason'],message:'Reason is required for a fee override.'});
