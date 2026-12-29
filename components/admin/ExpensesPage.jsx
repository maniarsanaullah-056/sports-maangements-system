'use client';
import {useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {AdminPage} from './AdminPage';
import {AdminList} from './AdminList';
import {Input} from './ManagementFields';
import {Dialog} from '@/components/ui/Dialog';
import {Button} from '@/components/ui/Button';
import {useToast} from '@/components/ui/Toast';
import {useAdminResource} from '@/hooks/useAdminResource';
import {api} from '@/lib/api';
import {datePKT,money} from '@/lib/format';
import {expenseForm} from '@/lib/validators/finance';
function ExpenseEditor({row,onClose,onSaved}){
 const form=useForm({resolver:zodResolver(expenseForm),defaultValues:{title:row.title??'',category:row.category??'',amount:row.amount??0,date:row.date??datePKT(),venueId:row.venueId??'',note:row.note??''}}),venues=useAdminResource('/admin/venues',{limit:100}),toast=useToast();
 async function save(body){try{await api('/admin/expenses'+(row.id?'/'+row.id:''),{method:row.id?'PATCH':'POST',body});toast('Expense saved.');onSaved()}catch(e){toast(e.message,'error')}}
 return <Dialog title={row.id?'Edit expense':'Add expense'} onClose={onClose} busy={form.formState.isSubmitting}><form className="space-y-4" onSubmit={form.handleSubmit(save)}><Input form={form} name="title" label="Title" required/><Input form={form} name="category" label="Category" required/><Input form={form} name="amount" label="Amount (PKR)" type="number" min="1" required/><Input form={form} name="date" label="Date" type="date" max={datePKT()} required/><Input form={form} name="venueId" label="Venue (optional)" options={(venues.data||[]).map(v=>({value:v.id,label:v.name}))}/>{venues.error&&<p role="alert">{venues.error.message}</p>}<Input form={form} name="note" label="Note" textarea/><Button type="submit" loading={form.formState.isSubmitting} disabled={venues.loading||!!venues.error}>Save expense</Button></form></Dialog>
}
export function ExpensesPage(){
 const [edit,setEdit]=useState(null),[remove,setRemove]=useState(null),[busy,setBusy]=useState(false),toast=useToast();
 async function voidExpense(r){if(busy)return;setBusy(true);try{await api('/admin/expenses/'+remove.id,{method:'DELETE'});toast('Expense voided.');setRemove(null);r.refresh()}catch(e){toast(e.message,'error')}finally{setBusy(false)}}
 return <AdminPage title="Expenses" description="Active expenses reduce net profit. Voided expenses stay in history and do not affect totals. Search by title, category or note."><AdminList path="/admin/expenses" filters={[{key:'from',label:'From',type:'date'},{key:'to',label:'To',type:'date'},{key:'includeVoid',label:'History',options:[{value:'true',label:'Include voided'}]}]} columns={['Title','Category','Date','Amount','Profit impact','Status','Actions']} extra={()=> <Button onClick={()=>setEdit({})}>Add expense</Button>} renderRow={row=>[row.title,row.category,row.date,money(row.amount),money(row.isVoid?0:-row.amount),row.isVoid?'Voided':'Active',row.isVoid?'—':<div key="actions" className="flex gap-2"><Button variant="secondary" onClick={()=>setEdit(row)}>Edit</Button><Button variant="danger" onClick={()=>setRemove(row)}>Void</Button></div>]}>{r=><>{edit&&<ExpenseEditor row={edit} onClose={()=>setEdit(null)} onSaved={()=>{setEdit(null);r.refresh()}}/>}{remove&&<Dialog title="Void expense" busy={busy} onClose={()=>setRemove(null)}><p>Void {remove.title} ({money(remove.amount)})? The record will remain in history.</p><Button className="mt-4" variant="danger" loading={busy} onClick={()=>voidExpense(r)}>Confirm void</Button></Dialog>}</>}</AdminList></AdminPage>
}