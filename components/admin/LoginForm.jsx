'use client';
import {useRef,useState} from 'react';
import {ThemeToggle} from '@/components/ui/ThemeToggle';
import {useRouter} from 'next/navigation';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {Activity,LockKeyhole,Eye,EyeOff} from 'lucide-react';
import {api} from '@/lib/api';
import {credentials} from '@/lib/validators';
import {Button} from '@/components/ui/Button';
import {Field} from '@/components/ui/Field';
import {useToast} from '@/components/ui/Toast';
export default function LoginForm(){const router=useRouter(),toast=useToast(),guard=useRef(false);const [busy,setBusy]=useState(false),[error,setError]=useState(''),[visible,setVisible]=useState(false);
 const {register,handleSubmit,formState:{errors}}=useForm({resolver:zodResolver(credentials),defaultValues:{email:'',password:''}});
 const submit=event=>handleSubmit(async input=>{if(guard.current)return;guard.current=true;setBusy(true);setError('');try{await api('/auth/login',{method:'POST',body:input});toast('Signed in.');router.replace('/admin');}catch(e){setError(e.message);}finally{guard.current=false;setBusy(false);}})(event);
 return <main className="min-h-dvh grid lg:grid-cols-[1fr_1fr]"><section className="pitch hidden lg:flex flex-col justify-center p-14 text-white"><span className="size-14 rounded-2xl grid place-items-center bg-field text-navy"><Activity size={32}/></span><p className="mt-8 text-xs uppercase font-bold text-field tracking-widest">Sports Management</p><h1 className="mt-4 text-5xl font-black tracking-tight max-w-lg">Your game-day operations, organized.</h1><p className="text-white/70 mt-5 max-w-lg">Manage bookings, venue schedules and customer operations in a protected workspace.</p></section><section className="relative grid place-items-center p-5 sm:p-10"><div className="absolute top-4 right-4"><ThemeToggle/></div><div className="card w-full max-w-md p-7 sm:p-9"><span className="size-12 rounded-xl bg-emerald-50 text-emerald-700 grid place-items-center"><LockKeyhole size={24}/></span><h1 className="text-3xl font-black mt-5">Admin sign in</h1><p className="text-sm text-muted mt-2">Use the administrator account. Public sign-up is not available.</p><form onSubmit={submit} className="space-y-5 mt-7" noValidate><Field label="Email" required id="admin-email" error={errors.email?.message}><input id="admin-email" type="email" autoComplete="username" className="field" {...register('email')}/></Field><Field label="Password" required id="admin-password" error={errors.password?.message}><div className="relative"><input id="admin-password" type={visible?'text':'password'} autoComplete="current-password" className="field pr-12" {...register('password')}/><button type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(v=>!v)} className="absolute right-3 top-3 text-muted">{visible?<EyeOff size={20}/>:<Eye size={20}/>}</button></div></Field>{error&&<p role="alert" className="text-red-800 bg-red-50 rounded-xl p-3 text-sm">{error}</p>}<Button type="submit" loading={busy} className="w-full">Sign in</Button></form></div></section></main>;
}
