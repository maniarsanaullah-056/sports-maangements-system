'use client';
import {useRef,useState} from 'react';
import {useForm,useController} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {Mail,MapPin,Phone,MessageSquare,Star,Send,CheckCircle2,ExternalLink,AlertCircle} from 'lucide-react';
import {api} from '@/lib/api';
import {usePublicResource} from '@/hooks/usePublicResource';
import {messageForm,messagePayload,feedbackForm,feedbackPayload} from '@/lib/validators/inbox';
import {Button} from '@/components/ui/Button';
import {Field} from '@/components/ui/Field';
import {useToast} from '@/components/ui/Toast';
import {LoadingState,ErrorState} from '@/components/ui/States';
import {safeHttp} from './PublicData';
function useSubmission(path,payload,reset,successMessage){
 const lock=useRef(false);const toast=useToast();const [busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState(false);
 async function submit(form){if(lock.current)return;lock.current=true;setBusy(true);setError('');setSuccess(false);
 try{await api(path,{method:'POST',body:payload(form)});reset();setSuccess(true);toast(successMessage);}catch(e){setError(e.message);}finally{lock.current=false;setBusy(false);}}
 return {busy,error,success,submit};
}
function Result({error,success,message}){
 return <>{error&&<p role="alert" className="bg-red-50 text-red-800 rounded-xl p-3 flex gap-2 text-sm"><AlertCircle size={18} className="shrink-0"/>{error}</p>}{success&&<p role="status" className="bg-emerald-50 text-emerald-800 rounded-xl p-3 flex gap-2 text-sm font-semibold"><CheckCircle2 size={18} className="shrink-0"/>{message}</p>}</>;
}
function MessageForm(){
 const {register,handleSubmit,reset,formState:{errors}}=useForm({resolver:zodResolver(messageForm),defaultValues:{name:'',phone:'',email:'',subject:'',message:''}});
 const state=useSubmission('/public/messages',messagePayload,reset,'Message sent successfully.');
 return <section className="card p-5 md:p-7"><div className="flex gap-3 items-center"><span className="size-12 rounded-xl bg-emerald-50 grid place-items-center text-emerald-700"><MessageSquare size={24}/></span><div><h2 className="font-black text-xl">Send us a message</h2><p className="text-sm text-muted">Ask about bookings, venues or services.</p></div></div><form id="message-form" onSubmit={e=>handleSubmit(state.submit)(e)} className="space-y-4 mt-6" noValidate>
 <div className="grid sm:grid-cols-2 gap-4"><Field id="contact-name" label="Full name" required error={errors.name?.message}><input id="contact-name" className="field" autoComplete="name" maxLength={120} {...register('name')}/></Field><Field id="contact-phone" label="Phone number" required error={errors.phone?.message}><input id="contact-phone" type="tel" className="field" autoComplete="tel" maxLength={30} {...register('phone')}/></Field></div>
 <Field id="contact-email" label="Email (optional)" error={errors.email?.message}><input id="contact-email" type="email" className="field" autoComplete="email" maxLength={254} {...register('email')}/></Field>
 <Field id="contact-subject" label="Subject" required error={errors.subject?.message}><input id="contact-subject" className="field" maxLength={200} {...register('subject')}/></Field>
 <Field id="contact-message" label="Message" required error={errors.message?.message}><textarea id="contact-message" className="field min-h-32" rows={5} maxLength={4000} {...register('message')}/></Field>
 <Result error={state.error} success={state.success} message="Your message was received."/><Button type="submit" loading={state.busy}><Send size={17}/>Send message</Button>
 </form></section>;
}
function FeedbackForm(){
 const {register,handleSubmit,reset,control,formState:{errors}}=useForm({resolver:zodResolver(feedbackForm),defaultValues:{name:'',rating:0,comment:''}});const {field:ratingField}=useController({control,name:'rating'});const rating=ratingField.value;
 const state=useSubmission('/public/feedback',feedbackPayload,reset,'Feedback submitted for review.');
 return <section className="card p-5 md:p-7" id="feedback"><div className="flex gap-3 items-center"><span className="size-12 rounded-xl bg-emerald-50 grid place-items-center text-emerald-700"><Star size={24}/></span><div><h2 className="font-black text-xl">Share your feedback</h2><p className="text-sm text-muted">Tell us how your sports experience went.</p></div></div><form id="feedback-form" onSubmit={e=>handleSubmit(state.submit)(e)} className="space-y-5 mt-6" noValidate>
 <Field id="feedback-name" label="Name (optional)" error={errors.name?.message}><input id="feedback-name" className="field" maxLength={120} placeholder="Sports Guest" {...register('name')}/></Field><fieldset><legend className="text-sm font-bold mb-2">Your rating *</legend><div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Star rating">{[1,2,3,4,5].map(n=><button key={n} type="button" role="radio" aria-label={n+' '+(n===1?'star':'stars')} aria-checked={rating===n} tabIndex={rating===n||(!rating&&n===1)?0:-1} onClick={()=>ratingField.onChange(n)} onKeyDown={e=>{if(['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(e.key)){e.preventDefault();const next=e.key==='ArrowLeft'||e.key==='ArrowDown'?(n===1?5:n-1):(n===5?1:n+1);ratingField.onChange(next);e.currentTarget.parentElement.children[next-1]?.focus();}}} className={`grid place-items-center size-12 rounded-xl border cursor-pointer transition focus-visible:ring-2 focus-visible:ring-emerald-600 ${n<=rating?'bg-amber-50 border-amber-300':'bg-white border-line hover:border-amber-400'}`}><Star aria-hidden="true" size={24} className={n<=rating?'text-amber-500 fill-amber-500':'text-slate-400'}/></button>)}</div><p className="text-xs text-muted mt-2">{rating?rating+' out of 5 stars':'Choose 1–5 stars'}</p>{errors.rating&&<p role="alert" className="text-red-700 text-xs">{errors.rating.message}</p>}</fieldset>
 <Field id="feedback-comment" label="Your feedback" required error={errors.comment?.message}><textarea id="feedback-comment" className="field min-h-32" rows={5} maxLength={4000} {...register('comment')}/></Field>
 <p className="text-sm text-muted">If you leave your name blank, approved feedback appears as Sports Guest. Feedback is reviewed before publication.</p><Result error={state.error} success={state.success} message="Thank you. Your feedback is pending review."/><Button type="submit" loading={state.busy}><Send size={17}/>Submit feedback</Button>
 </form></section>;
}
function ContactDetails(){const settings=usePublicResource('/public/settings');if(settings.loading)return <LoadingState label="Loading contact details…"/>;if(settings.error)return <ErrorState message={settings.error.message} retry={settings.retry}/>;const s=settings.data||{},links=Object.entries(s.socialLinks||{}).filter(([,url])=>safeHttp(url));return <aside className="card p-5 md:p-6 self-start"><p className="text-emerald-700 text-xs font-bold uppercase tracking-widest">Contact information</p><h2 className="font-black text-xl mt-2">{s.businessName||'Sports Management'}</h2><div className="mt-5 space-y-4">{s.address&&<p className="flex items-start gap-3 text-sm"><MapPin size={19} className="text-emerald-700 shrink-0"/>{s.address}</p>}{s.phone&&<a href={'tel:'+s.phone} className="flex gap-3 text-sm font-semibold break-all"><Phone size={19} className="text-emerald-700 shrink-0"/>{s.phone}</a>}{s.email&&<a href={'mailto:'+s.email} className="flex gap-3 text-sm font-semibold break-all"><Mail size={19} className="text-emerald-700 shrink-0"/>{s.email}</a>}{!s.phone&&!s.email&&!s.address&&<p className="text-muted text-sm">Contact details are not configured yet. Use the message form to get in touch.</p>}{links.length>0&&<div className="border-t border-line pt-4"><p className="font-bold text-sm mb-3">Follow us</p>{links.map(([key,url])=><a key={key} href={safeHttp(url)} target="_blank" rel="noopener noreferrer" className="flex gap-2 items-center text-sm capitalize text-emerald-700 font-bold mb-2">{key}<ExternalLink size={14}/></a>)}</div>}</div></aside>}
export default function ContactForms(){return <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-6"><div className="space-y-6"><MessageForm/><FeedbackForm/></div><ContactDetails/></div>}
