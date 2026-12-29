'use client';
import {useId,useState} from 'react';
import {useWatch} from 'react-hook-form';
import {api} from '@/lib/api';
import {Field} from '@/components/ui/Field';
import {Button} from '@/components/ui/Button';
import {useToast} from '@/components/ui/Toast';
import {timeLabel} from '@/lib/format';
export function Input({form,name,label,type='text',options,required=false,textarea=false,numeric=false,...props}){
 const id=useId(),error=name.split('.').reduce((v,k)=>v?.[k],form.formState.errors)?.message;
 const registration=form.register(name,{valueAsNumber:type==='number'||numeric});
 const attrs={id,className:'field',...registration,'aria-invalid':Boolean(error),'aria-describedby':error?id+'-error':undefined,required};
 return <Field id={id} label={label} error={error} required={required}>{options?<select {...attrs}><option value="">Select</option>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:textarea?<textarea {...attrs} rows={3} {...props}/>:<input {...attrs} type={type} {...props}/>}</Field>;
}
export function Check({form,name,label}){return <label className="flex items-center gap-2 font-semibold text-sm"><input type="checkbox" {...form.register(name)}/>{label}</label>}
export function ImageField({form,name,multiple=false,onBusy}){
 const toast=useToast(),[busy,setBusy]=useState(false),value=useWatch({control:form.control,name});
 async function upload(e){const file=e.target.files?.[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){toast('Choose a PNG, JPEG or WebP under 5 MB.','error');return;}setBusy(true);onBusy?.(true);try{const body=new FormData();body.append('image',file);const {data}=await api('/admin/uploads',{method:'POST',body});form.setValue(name,multiple?[...(value||[]),data.url]:data.url,{shouldValidate:true});toast('Image uploaded.');}catch(e){toast(e.message,'error')}finally{setBusy(false);onBusy?.(false);e.target.value='';}}
 const images=multiple?value||[]:value?[value]:[];
 return <div className="space-y-2"><label className="block text-sm font-semibold">Upload image<input className="field mt-1" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy||(multiple&&images.length>=20)} onChange={upload}/></label>{busy&&<p role="status">Uploading image...</p>}{images.map((url,i)=><div className="flex items-center gap-2 text-xs" key={url+i}><a className="min-w-0 truncate underline" href={url} target="_blank" rel="noreferrer">{url}</a><Button variant="secondary" onClick={()=>form.setValue(name,multiple?images.filter((_,n)=>n!==i):'',{shouldValidate:true})}>Remove</Button></div>)}</div>
}
export const slotOptions=(min,max)=>Array.from({length:(max-min)/30+1},(_,i)=>({value:min+i*30,label:timeLabel(min+i*30)}));
