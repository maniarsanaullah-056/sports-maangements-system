'use client';
import {useRef,useState} from 'react';
import Link from 'next/link';
import {ThemeToggle} from '@/components/ui/ThemeToggle';
import {useRouter} from 'next/navigation';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {Activity,LockKeyhole,Eye,EyeOff,ArrowLeft,ArrowRight,CalendarCheck,ShieldCheck,BarChart3} from 'lucide-react';
import {api} from '@/lib/api';
import {beginSportLoading,startSportNavigation} from '@/lib/sport-loading';
import {credentials} from '@/lib/validators';
import {Button} from '@/components/ui/Button';
import {Field} from '@/components/ui/Field';
import {useToast} from '@/components/ui/Toast';
import './smart-sport-login.css';

export default function LoginForm(){
 const router=useRouter(),toast=useToast(),guard=useRef(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[visible,setVisible]=useState(false);
 const {register,handleSubmit,formState:{errors}}=useForm({resolver:zodResolver(credentials),defaultValues:{email:'',password:''}});
 const submit=event=>handleSubmit(async input=>{if(guard.current)return;guard.current=true;setBusy(true);setError('');const finish=beginSportLoading('Signing in');try{await api('/auth/login',{method:'POST',body:input});toast('Signed in.');startSportNavigation('/admin');router.replace('/admin');}catch(e){setError(e.message);}finally{finish();guard.current=false;setBusy(false);}})(event);

 return <main className="smart-admin-login">
  <section className="sal-hero" aria-labelledby="admin-hero-heading">
   <div className="sal-image" aria-hidden="true"/>
   <div className="sal-hero-content">
    <Link href="/" className="sal-brand"><span className="sal-brand-icon"><Activity size={26}/></span><span>SMART SPORT<small>MANAGEMENT SYSTEM</small></span></Link>
    <div className="sal-hero-copy">
     <p className="sal-eyebrow"><span/> ADMIN WORKSPACE</p>
     <h1 id="admin-hero-heading">Own the game.<br/><em>Run the venue.</em></h1>
     <p>Manage bookings, venue schedules, customer operations and financial reporting from one protected workspace.</p>
     <div className="sal-hero-features"><span><CalendarCheck size={18}/> Booking management</span><span><BarChart3 size={18}/> Analytics & reports</span><span><ShieldCheck size={18}/> Secure access</span></div>
    </div>
    <div className="sal-hero-footer"><span>PLAY. BOOK. MANAGE.</span><span>Smart Sport / Admin</span></div>
   </div>
  </section>
  <section className="sal-auth" aria-labelledby="admin-login-heading">
   <div className="sal-toolbar"><Link href="/" className="sal-back"><ArrowLeft size={18}/> System overview</Link><ThemeToggle/></div>
   <div className="sal-auth-card">
    <div className="sal-lock"><LockKeyhole size={25}/></div>
    <span className="sal-auth-kicker">ADMIN ACCESS</span>
    <h2 id="admin-login-heading">Admin sign in</h2>
    <p className="sal-summary">Welcome back. Sign in with your administrator account to manage Smart Sport.</p>
    <form onSubmit={submit} className="sal-form" noValidate>
     <Field label="Email" required id="admin-email" error={errors.email?.message}><input id="admin-email" type="email" autoComplete="username" placeholder="Enter your email" className="field" aria-invalid={!!errors.email} aria-describedby={errors.email?'admin-email-error':undefined} {...register('email')}/></Field>
     <Field label="Password" required id="admin-password" error={errors.password?.message}><div className="relative"><input id="admin-password" type={visible?'text':'password'} autoComplete="current-password" placeholder="Enter your password" className="field pr-12" aria-invalid={!!errors.password} aria-describedby={errors.password?'admin-password-error':undefined} {...register('password')}/><button type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(v=>!v)} className="sal-password-toggle">{visible?<EyeOff size={20}/>:<Eye size={20}/>}</button></div></Field>
     {error&&<p role="alert" className="text-red-800 bg-red-50 rounded-xl p-3 text-sm">{error}</p>}
     <Button type="submit" loading={busy} className="sal-submit w-full">Sign in <ArrowRight size={18}/></Button>
    </form>
    <div className="sal-security"><ShieldCheck size={18}/><span>Authorized administrator only. Public sign-up is not available.</span></div>
   </div>
  </section>
 </main>;
}
