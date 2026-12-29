import {absolutePKT,datePKT,canComplete} from '../format/index.js';
export const statuses=['pending','confirmed','completed','cancelled'];
export const paymentStatuses=['unpaid','partial','paid','refund_due'];
export const isFinal=status=>status==='completed'||status==='cancelled';
export function bookingActions(booking,now=Date.now()){
 if(isFinal(booking.status))return [];
 return booking.status==='pending'?[{status:'confirmed',enabled:true},{status:'cancelled',enabled:true},{status:'reschedule',enabled:true}]:booking.status==='confirmed'?[{status:'completed',enabled:canComplete(booking,now)},{status:'cancelled',enabled:true},{status:'reschedule',enabled:true}]:[];
}
export function bookingQuery({status='',paymentStatus='',venueId='',from='',to='',search='',sort='-createdAt',page=1,limit=15}={}){return {status,paymentStatus,venueId,from,to,search:search.trim(),sort,page,limit};}
export function shiftDate(date,days){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
export function calendarRange(anchor,view){
 if(view==='day')return {from:anchor,to:anchor};
 if(view==='week'){const weekday=new Date(anchor+'T12:00:00Z').getUTCDay();const from=shiftDate(anchor,-((weekday+6)%7));return {from,to:shiftDate(from,6)};}
 const [year,month]=anchor.split('-').map(Number);const from=anchor.slice(0,7)+'-01',to=new Date(Date.UTC(year,month,0,12)).toISOString().slice(0,10);return {from,to};
}
export function rangeDays(from,to){const days=[];for(let d=from;d<=to;d=shiftDate(d,1))days.push(d);return days;}
export function moveAnchor(anchor,view,direction){if(view==='day')return shiftDate(anchor,direction);if(view==='week')return shiftDate(anchor,7*direction);const [y,m]=anchor.split('-').map(Number);return new Date(Date.UTC(y,m-1+direction,1,12)).toISOString().slice(0,10);}
export function eventsForDate(events,date){const start=absolutePKT(date,0),end=absolutePKT(shiftDate(date,1),0);return events.filter(e=>absolutePKT(e.date,e.startMin)<end&&absolutePKT(e.date,e.endMin)>start);}
export function calendarEvents(data){return [...(data?.bookings||[]).map(x=>({...x,eventType:'booking'})),...(data?.blocks||[]).map(x=>({...x,eventType:'block'}))].sort((a,b)=>absolutePKT(a.date,a.startMin)-absolutePKT(b.date,b.startMin));}
export const today=datePKT;
