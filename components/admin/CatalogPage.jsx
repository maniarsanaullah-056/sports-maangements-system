'use client';
import {useState} from 'react';
import {useForm,useFieldArray,useWatch} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {Plus,Pencil,Trash2} from 'lucide-react';
import {api} from '@/lib/api';
import {money} from '@/lib/format';
import {catalogDefaults,catalogForms,days,slugify} from '@/lib/validators/management';
import {useAdminResource} from '@/hooks/useAdminResource';
import {AdminPage} from './AdminPage';
import {AdminList} from './AdminList';
import {Check,ImageField,Input,slotOptions} from './ManagementFields';
import {Button} from '@/components/ui/Button';
import {Dialog} from '@/components/ui/Dialog';
import {useToast} from '@/components/ui/Toast';
import {LoadingState,ErrorState} from '@/components/ui/States';
const labels={sports:'Sport',services:'Service',venues:'Venue',equipment:'Equipment'};
const status=[{value:'true',label:'Active'},{value:'false',label:'Inactive'}];
const opts=rows=>(rows||[]).map(r=>({value:r.id,label:r.name+(r.isActive?'':' (inactive)')}));
function CatalogForm({type,row,onClose,onSaved}){
 const [uploading,setUploading]=useState(false),toast=useToast();
 const form=useForm({resolver:zodResolver(catalogForms[type]),defaultValues:catalogDefaults(type,row)});
 const busy=form.formState.isSubmitting||uploading;
 const sports=useAdminResource('/admin/sports',{limit:100},type==='venues');
 const venues=useAdminResource('/admin/venues',{limit:100},type==='equipment');
 const venueId=useWatch({control:form.control,name:'venueId'});
 const equipmentSports=useAdminResource('/admin/sports',{limit:100},type==='equipment');
 const rates=useFieldArray({control:form.control,name:'sports'});
 const amenities=useWatch({control:form.control,name:'amenities'});
 const venue=venues.data?.find(v=>v.id===venueId);
 const reference=type==='venues'?[sports]:type==='equipment'?[venues,equipmentSports]:[];
 async function save(values){try{await api('/admin/'+type+(row.id?'/'+row.id:''),{method:row.id?'PATCH':'POST',body:values});toast(labels[type]+' saved.');onSaved();}catch(e){toast(e.message,'error');}}
 return <Dialog title={(row.id?'Edit ':'Add ')+labels[type]} busy={busy} onClose={onClose} drawer={type==='venues'}><form className="space-y-4" onSubmit={form.handleSubmit(save)}><Input form={form} name="name" label="Name" required/>{type!=='equipment'&&<><div className="flex gap-2 items-end"><div className="flex-1"><Input form={form} name="slug" label="URL slug" required/></div><Button variant="secondary" onClick={()=>form.setValue('slug',slugify(form.getValues('name')),{shouldValidate:true})}>Generate</Button></div><Input form={form} name="description" label="Description" textarea/></>}{reference.some(x=>x.loading)?<LoadingState label="Loading reference records"/>:reference.some(x=>x.error)?<ErrorState message="Cannot load reference records." retry={()=>reference.forEach(x=>x.refresh())}/>:null}
 {type==='venues'?<><Input form={form} name="area" label="Area" required/><Input form={form} name="address" label="Address" required/><Input form={form} name="mapUrl" label="Map URL"/><Input form={form} name="capacity" label="Player capacity" type="number" min="1" required/><ImageField form={form} name="images" multiple onBusy={setUploading}/><label className="block font-semibold text-sm">Amenities (one per line)<textarea className="field mt-1" defaultValue={(amenities||[]).join('\n')} onChange={e=>form.setValue('amenities',e.target.value.split('\n').map(s=>s.trim()).filter(Boolean),{shouldValidate:true})}/></label><h3 className="font-bold">Sport rates</h3>{rates.fields.map((r,i)=><div className="grid grid-cols-[1fr_1fr_auto] gap-2 items-end" key={r.id}><Input form={form} name={'sports.'+i+'.sportId'} label="Sport" options={opts(sports.data)} required/><Input form={form} name={'sports.'+i+'.hourlyRate'} label="PKR/hour" type="number" min="0" required/><Button variant="secondary" onClick={()=>rates.remove(i)} aria-label="Remove sport"><Trash2 size={16}/></Button></div>)}<Button variant="secondary" onClick={()=>rates.append({sportId:'',hourlyRate:0})}>Add sport rate</Button><p className="text-red-700 text-sm">{form.formState.errors.sports?.message||form.formState.errors.sports?.root?.message}</p><h3 className="font-bold">Weekly hours (PKT)</h3>{days.map(day=><div className="border border-line rounded-xl p-3" key={day}><h4 className="capitalize font-semibold mb-2">{day}</h4><Check form={form} name={'weeklyHours.'+day+'.closed'} label="Closed"/><div className="mt-2 grid grid-cols-2 gap-2"><Input form={form} name={'weeklyHours.'+day+'.openMin'} label="Open" options={slotOptions(0,1410)} numeric/><Input form={form} name={'weeklyHours.'+day+'.closeMin'} label="Close" options={slotOptions(30,1800)} numeric/></div></div>)}</>:type==='equipment'?<><Input form={form} name="venueId" label="Venue" options={opts(venues.data)} required/><Input form={form} name="sportId" label="Sport" options={opts(equipmentSports.data?.filter(s=>venue?.sports?.some(r=>r.sportId===s.id)))} required/><Input form={form} name="rentPrice" label="Rent PKR per booking" type="number" min="0" required/><Input form={form} name="stock" label="Stock" type="number" min="0" required/></>:<><Input form={form} name="image" label="Image URL"/><ImageField form={form} name="image" onBusy={setUploading}/></>}
 <Check form={form} name="isActive" label="Active and available"/><div className="flex justify-end gap-2"><Button variant="secondary" disabled={busy} onClick={onClose}>Cancel</Button><Button type="submit" loading={busy} disabled={reference.some(x=>x.loading||x.error)}>Save</Button></div></form></Dialog>
}
export function CatalogPage({type}){
 const [edit,setEdit]=useState(null),[remove,setRemove]=useState(null),[busy,setBusy]=useState(false),toast=useToast(),label=labels[type];
 async function deactivate(resource){if(busy)return;setBusy(true);try{await api('/admin/'+type+'/'+remove.id,{method:'DELETE'});toast(label+' deactivated.');setRemove(null);resource.refresh();}catch(e){toast(e.message,'error')}finally{setBusy(false)}}
 return <AdminPage title={label==='Equipment'?label:label+'s'} description="Manage active and inactive catalog records."><AdminList path={'/admin/'+type} filters={[{key:'isActive',label:'Status',options:status}]} columns={['Name',type==='equipment'?'Rent / Stock':type==='venues'?'Area / Capacity':'Slug','Status','Actions']} extra={()=> <Button onClick={()=>setEdit({})}><Plus size={17}/>Add {label}</Button>} renderRow={row=>[row.name,type==='equipment'?money(row.rentPrice)+' / '+row.stock:type==='venues'?row.area+' / '+row.capacity:row.slug,<span className={row.isActive?'text-emerald-700 font-bold':'text-muted'} key="status">{row.isActive?'Active':'Inactive'}</span>,<div className="flex gap-2" key="actions"><Button variant="secondary" onClick={()=>setEdit(row)}><Pencil size={15}/>Edit</Button>{row.isActive&&<Button variant="danger" onClick={()=>setRemove(row)}>Deactivate</Button>}</div>]}>{resource=><>{edit&&<CatalogForm type={type} row={edit} onClose={()=>setEdit(null)} onSaved={()=>{setEdit(null);resource.refresh()}}/>}{remove&&<Dialog title={'Deactivate '+label} busy={busy} onClose={()=>setRemove(null)}><p>Deactivate {remove.name}? Existing booking snapshots are preserved.</p><div className="mt-4 flex justify-end gap-2"><Button variant="secondary" disabled={busy} onClick={()=>setRemove(null)}>Cancel</Button><Button variant="danger" loading={busy} onClick={()=>deactivate(resource)}>Deactivate</Button></div></Dialog>}</>}</AdminList></AdminPage>
}