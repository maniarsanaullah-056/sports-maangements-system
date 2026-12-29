'use client';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useRouter} from 'next/navigation';
import {useAdminResource} from '@/hooks/useAdminResource';
import {settingForm,settingDefaults,passwordForm} from '@/lib/validators/management';
import {Input} from './ManagementFields';
import {AdminPage} from './AdminPage';
import {Button} from '@/components/ui/Button';
import {LoadingState,ErrorState} from '@/components/ui/States';
import {useToast} from '@/components/ui/Toast';
import {api} from '@/lib/api';
function Business({row,refresh}){
 const form=useForm({resolver:zodResolver(settingForm),defaultValues:settingDefaults(row)}),toast=useToast();
 async function save(body){try{await api('/admin/settings',{method:'PATCH',body});toast('Settings saved.');refresh();}catch(e){toast(e.message,'error')}}
 return <form className="card p-5 space-y-5" onSubmit={form.handleSubmit(save)}><h2 className="font-black text-xl">Business information</h2><div className="grid sm:grid-cols-2 gap-4">{['businessName','phone','email','address'].map((name,i)=><Input key={name} form={form} name={name} label={['Business name','Phone','Email','Address'][i]} required={i===0}/>)}</div><h2 className="font-black text-xl">Social links</h2><div className="grid sm:grid-cols-2 gap-4">{['facebook','instagram','whatsapp','website'].map(name=><Input key={name} form={form} name={'socialLinks.'+name} label={name}/>)}</div><h2 className="font-black text-xl">Booking and tax rules</h2><div className="grid sm:grid-cols-2 gap-4">{[['salesTaxPercent','Sales tax %'],['advancePercent','Advance %'],['pendingExpiryHours','Pending expiry hours'],['cancellationPolicy.freeBeforeHours','Free cancellation hours'],['cancellationPolicy.lateAdvancePercent','Late fee % of advance']].map(([name,label])=><Input key={name} form={form} name={name} label={label} type="number" step="0.01" min="0" required/>)}</div><h2 className="font-black text-xl">Payment instructions</h2><div className="grid sm:grid-cols-2 gap-4">{['cash','bank_transfer','jazzcash','easypaisa'].map(name=><Input key={name} form={form} name={'paymentInstructions.'+name} label={name.replaceAll('_',' ')} textarea/>)}</div><Button type="submit" loading={form.formState.isSubmitting}>Save settings</Button></form>
}
function Password(){
 const form=useForm({resolver:zodResolver(passwordForm),defaultValues:{currentPassword:'',newPassword:'',confirmPassword:''}}),toast=useToast(),router=useRouter();
 async function save({currentPassword,newPassword}){try{await api('/auth/password',{method:'PATCH',body:{currentPassword,newPassword}});toast('Password changed. Sign in again.');router.replace('/admin/login');}catch(e){toast(e.message,'error')}}
 return <form className="card p-5 space-y-4" onSubmit={form.handleSubmit(save)}><h2 className="font-black text-xl">Change password</h2><p className="text-sm text-muted">Use at least 12 characters. This ends your current session.</p><Input form={form} name="currentPassword" label="Current password" type="password" autoComplete="current-password" required/><Input form={form} name="newPassword" label="New password" type="password" autoComplete="new-password" required/><Input form={form} name="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" required/><Button type="submit" loading={form.formState.isSubmitting}>Change password</Button></form>
}
export function SettingsPage(){const r=useAdminResource('/admin/settings');return <AdminPage title="Settings" description="Business profile, booking rules and account security."><div className="space-y-5">{r.loading?<LoadingState/>:r.error?<ErrorState message={r.error.message} retry={r.retry}/>:<Business row={r.data} refresh={r.refresh}/>}<Password/></div></AdminPage>}
