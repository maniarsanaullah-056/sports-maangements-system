import { z } from 'zod';
import { bookingDate,slotMinute } from './index.js';
const id=z.string().regex(/^[a-f0-9]{24}$/i,'Choose a valid option.');
export const phone=z.string().trim().min(7,'Enter a valid phone number.').max(30).regex(/^\+?[\d\s()-]+$/,'Enter a valid phone number.').transform(value=>{const p=value.replace(/\D/g,'');return p.startsWith('92')&&p.length===12?'0'+p.slice(2):p;}).pipe(z.string().min(7).max(15));
const equipmentItem=z.object({equipmentId:id,qty:z.number().int().min(1).max(100000)});
export const bookingForm=z.object({
 venueId:id,sportId:id,date:bookingDate,
 startMin:slotMinute.max(1770),endMin:slotMinute.min(30),
 players:z.number().int().min(1).max(10000),
 equipmentMode:z.enum(['own','rent']),equipment:z.array(equipmentItem).max(50),
 name:z.string().trim().min(1,'Enter your name.').max(120),phone,
 email:z.union([z.literal(''),z.string().trim().email('Enter a valid email.').max(254)]).optional(),
 notes:z.string().trim().max(2000).optional()
}).superRefine((v,ctx)=>{
 if(v.startMin>=v.endMin)ctx.addIssue({code:'custom',path:['endMin'],message:'End must be after start.'});
 if(v.equipmentMode==='rent'&&!v.equipment.length)ctx.addIssue({code:'custom',path:['equipment'],message:'Choose at least one rental item.'});
 if(v.equipmentMode==='own'&&v.equipment.length)ctx.addIssue({code:'custom',path:['equipment'],message:'Remove rental items for own equipment.'});
 if(new Set(v.equipment.map(e=>e.equipmentId)).size!==v.equipment.length)ctx.addIssue({code:'custom',path:['equipment'],message:'Rental items must be unique.'});
});
export const trackingForm=z.object({bookingCode:z.string().trim().toUpperCase().regex(/^SP-\d{4}-\d{6,}$/,'Enter a booking code such as SP-2026-000123.'),phone});
export function toBookingPayload(form){const v=bookingForm.parse(form);return {...v,...(!v.email?{email:undefined}:{}),...(!v.notes?{notes:undefined}:{})};}
