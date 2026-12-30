'use client';
import {useCallback,useEffect,useState} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import {CalendarDays,CalendarPlus,ClipboardList,Clock,CheckCircle2,XCircle,CalendarCheck,MapPin,Trophy,Layers,Package,Mail,Settings,Receipt,Wallet,Coins,Users,LayoutDashboard,ChartNoAxesCombined} from 'lucide-react';
import {api} from '@/lib/api';
import {beginSportLoading,startSportNavigation} from '@/lib/sport-loading';
import {loadAdmin} from '@/lib/api/admin';
import {AdminShell} from './AdminShell';
import {LoadingState,ErrorState} from '@/components/ui/States';
import {useToast} from '@/components/ui/Toast';
const items=[{href:'/admin',label:'Dashboard',icon:LayoutDashboard},{href:'/admin/reports',label:'Analytics & reports',icon:ChartNoAxesCombined},{href:'/admin/bookings',label:'All bookings',icon:ClipboardList},{href:'/admin/bookings/pending',label:'Pending',icon:Clock},{href:'/admin/bookings/confirmed',label:'Confirmed',icon:CalendarCheck},{href:'/admin/bookings/completed',label:'Completed',icon:CheckCircle2},{href:'/admin/bookings/cancelled',label:'Cancelled',icon:XCircle},{href:'/admin/bookings/new',label:'Manual booking',icon:CalendarPlus},{href:'/admin/calendar',label:'Calendar',icon:CalendarDays},{href:'/admin/venues',label:'Venues',icon:MapPin},{href:'/admin/sports',label:'Sports',icon:Trophy},{href:'/admin/services',label:'Services',icon:Layers},{href:'/admin/equipment',label:'Equipment',icon:Package},{href:'/admin/inbox',label:'Inbox & feedback',icon:Mail},{href:'/admin/settings',label:'Settings',icon:Settings},{href:'/admin/invoices',label:'Invoices',icon:Receipt},{href:'/admin/payments',label:'Payments',icon:Wallet},{href:'/admin/expenses',label:'Expenses',icon:Coins},{href:'/admin/customers',label:'Customers',icon:Users}];
export function AdminGate({children}){
 const router=useRouter(),pathname=usePathname(),toast=useToast();
 const [state,setState]=useState({admin:null,loading:true,error:null}),[attempt,setAttempt]=useState(0),[signingOut,setSigningOut]=useState(false);
 const redirect=useCallback(()=>{setState({admin:null,loading:true,error:null});startSportNavigation('/admin/login');router.replace('/admin/login');},[router]);
 useEffect(()=>{let active=true;loadAdmin('/auth/me').then(r=>{if(active)setState({admin:r.data,loading:false,error:null})},e=>{if(!active)return;if(e.status===401)redirect();else setState({admin:null,loading:false,error:e});});return()=>{active=false};},[attempt,redirect]);
 useEffect(()=>{window.addEventListener('sports:session-expired',redirect);return()=>window.removeEventListener('sports:session-expired',redirect)},[redirect]);
 async function signOut(){if(signingOut)return;setSigningOut(true);const finish=beginSportLoading('Signing out');try{await api('/auth/logout',{method:'POST'});toast('Signed out.');redirect();}catch(e){if(e.status===401)redirect();else toast(e.message,'error');}finally{finish();setSigningOut(false);}}
 if(state.loading)return <main className="min-h-dvh grid place-items-center"><LoadingState label="Checking your session…"/></main>;
 if(state.error)return <main className="shell py-16"><ErrorState message={state.error.message} retry={()=>{setState({admin:null,loading:true,error:null});setAttempt(n=>n+1)}}/></main>;
 return <AdminShell items={items} pathname={pathname} onSignOut={signOut} signingOut={signingOut} admin={state.admin}>{children}</AdminShell>;
}
