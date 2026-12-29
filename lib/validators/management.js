import {z} from 'zod';
export const days=['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
const name=z.string().trim().min(1).max(120),id=z.string().regex(/^[a-f0-9]{24}$/i), url=z.string().trim().max(2048).refine(v=>!v||/^https?:\/\//i.test(v)&&URL.canParse(v),'Use an HTTP(S) URL.');
const integer=(min,max)=>z.number().int().min(min).max(max);
const price=integer(0,100000000),percent=z.number().min(0).max(100).refine(v=>Math.abs(v*100-Math.round(v*100))<1e-8);
const base={name,slug:z.string().trim().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),description:z.string().max(4000),isActive:z.boolean()};
const hours=z.object({openMin:integer(0,1410).multipleOf(30),closeMin:integer(30,1800).multipleOf(30),closed:z.boolean()}).refine(v=>v.closed||v.closeMin>v.openMin,{path:['closeMin'],message:'Closing must be after opening.'});
export const catalogForms={
 sports:z.object({...base,image:url}),services:z.object({...base,image:url}),
 venues:z.object({...base,area:name,address:z.string().trim().min(1).max(500),mapUrl:url,images:z.array(url.refine(Boolean)).max(20),amenities:z.array(z.string().trim().min(1).max(100)).max(50),capacity:integer(1,10000),sports:z.array(z.object({sportId:id,hourlyRate:price})).min(1).max(50).refine(v=>new Set(v.map(r=>r.sportId)).size===v.length,'Choose each sport once.'),weeklyHours:z.object(Object.fromEntries(days.map(d=>[d,hours])))}),
 equipment:z.object({name,venueId:id,sportId:id,rentPrice:price,stock:integer(0,100000),isActive:z.boolean()})
};
const links=['facebook','instagram','whatsapp','website'],methods=['cash','bank_transfer','jazzcash','easypaisa'];
export const settingForm=z.object({businessName:name,phone:z.string().max(50),email:z.union([z.literal(''),z.email().max(254)]),address:z.string().max(500),socialLinks:z.object(Object.fromEntries(links.map(k=>[k,url]))),paymentInstructions:z.object(Object.fromEntries(methods.map(k=>[k,z.string().max(1000)]))),salesTaxPercent:percent,advancePercent:percent,pendingExpiryHours:integer(1,168),cancellationPolicy:z.object({freeBeforeHours:integer(0,720),lateAdvancePercent:percent})});
export const passwordForm=z.object({currentPassword:z.string().min(1).refine(s=>new TextEncoder().encode(s).length<=72),newPassword:z.string().min(12).refine(s=>new TextEncoder().encode(s).length<=72),confirmPassword:z.string()}).refine(v=>v.newPassword===v.confirmPassword,{path:['confirmPassword'],message:'Passwords must match.'}).refine(v=>v.currentPassword!==v.newPassword,{path:['newPassword'],message:'Choose a different password.'});
export const slugify=v=>v.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function catalogDefaults(type,row={}){
 const basic={name:'',slug:'',description:'',isActive:true};
 const defaults=type==='equipment'?{name:'',venueId:'',sportId:'',rentPrice:0,stock:0,isActive:true}:type==='venues'?{...basic,area:'',address:'',mapUrl:'',images:[],amenities:[],capacity:10,sports:[],weeklyHours:Object.fromEntries(days.map(d=>[d,{openMin:540,closeMin:1320,closed:false}]))}:{...basic,image:''};
 return Object.fromEntries(Object.keys(defaults).map(k=>[k,row[k]??defaults[k]]));
}
export function settingDefaults(row){return {businessName:row.businessName,phone:row.phone??'',email:row.email??'',address:row.address??'',salesTaxPercent:row.salesTaxPercent,advancePercent:row.advancePercent,pendingExpiryHours:row.pendingExpiryHours,cancellationPolicy:row.cancellationPolicy,socialLinks:Object.fromEntries(links.map(k=>[k,row.socialLinks?.[k]??''])),paymentInstructions:Object.fromEntries(methods.map(k=>[k,row.paymentInstructions?.[k]??'']))};}