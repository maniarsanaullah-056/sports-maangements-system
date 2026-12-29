import { absolutePKT } from '../format/index.js';
export function freeSlots(availability,date,now=Date.now()){
 if(!availability||availability.closed)return [];
 const {openMin,closeMin,busy=[]}=availability;
 const slots=[];
 for(let minute=openMin;minute+30<=closeMin;minute+=30)if(absolutePKT(date,minute)>=now&&!busy.some(b=>minute<b.endMin&&minute+30>b.startMin))slots.push(minute);
 return slots;
}
export function endOptions(slots,start){
 const set=new Set(slots);const ends=[];
 if(!Number.isInteger(start))return ends;
 for(let m=start;set.has(m);m+=30)ends.push(m+30);
 return ends;
}
export function selectedRangeAvailable(slots,start,end){return Number.isInteger(start)&&Number.isInteger(end)&&endOptions(slots,start).includes(end);}
export const bookingSteps=['Venue & sport','Date & time','Players & equipment','Your details','Review & book'];
export function paymentInstructionEntries(settings){return Object.entries(settings?.paymentInstructions||{}).filter(([,text])=>typeof text==='string'&&text.trim());}
