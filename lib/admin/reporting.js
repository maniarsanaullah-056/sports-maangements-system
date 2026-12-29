export const reportTypes=['summary','bookings','payments','refunds','expenses','revenue','venues','sports'];
export const reportMetrics=[['advanceReceived','Advance received'],['finalReceived','Final received'],['totalReceived','Total received'],['totalRefunds','Total refunds'],['netPaid','Net received'],['pendingBalance','Pending balance'],['refundsDue','Refunds due'],['taxCollected','Tax collected (informational)'],['expenses','Expenses'],['netProfit','Net profit']];
export function reportRangeValid({from,to,groupBy}){return /^\d{4}-\d{2}-\d{2}$/.test(from)&&/^\d{4}-\d{2}-\d{2}$/.test(to)&&from<=to&&Date.parse(to)-Date.parse(from)<=366*5*86400000&&['day','week','month'].includes(groupBy);}
export function chartRows(series){return (series||[]).map(x=>({period:x.period,value:x.value}));}
