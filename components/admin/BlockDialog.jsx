'use client';
import {useRef,useState} from 'react';
import {api} from '@/lib/api';
import {blockForm} from '@/lib/validators/operations';
import {absolutePKT,datePKT} from '@/lib/format';
import {Dialog} from '@/components/ui/Dialog';
import {Button} from '@/components/ui/Button';
import {Field} from '@/components/ui/Field';
import {useToast} from '@/components/ui/Toast';
import {SlotFields} from './SlotFields';
export function BlockDialog({block,day,venues,onClose,onChanged}){
 const [values,setValues]=useState({venueId:block?String(block.venueId):'',date:block?.date||day||datePKT(),startMin:block?.startMin??540,endMin:block?.endMin??600,title:block?.title||'',type:block?.type||'maintenance',reason:block?.reason||''}),[error,setError]=useState(''),[busy,setBusy]=useState(false),[confirmDelete,setConfirmDelete]=useState(false);const guard=useRef(false),toast=useToast();
 const change=(key,value)=>setValues(v=>({...v,[key]:value}));
 async function run(method,body){if(guard.current)return;guard.current=true;setBusy(true);setError('');try{await api('/admin/blocks'+(block?'/'+encodeURIComponent(block.id):''),{method,body});toast(method==='DELETE'?'Slot block removed.':'Slot block saved.');onChanged();onClose();}catch(e){setError(e.message);}finally{guard.current=false;setBusy(false);}}
 function save(e){e.preventDefault();const input=blockForm.safeParse(values);if(!input.success){setError(input.error.issues[0].message);return;}if(absolutePKT(values.date,values.startMin)<Date.now()){setError('Choose a future slot.');return;}run(block?'PATCH':'POST',input.data)}
 return <Dialog title={block?'Edit slot block':'Block a slot'} onClose={onClose} busy={busy}><form onSubmit={save} className="space-y-4"><Field id="block-title" label="Title" required><input id="block-title" className="field" maxLength={120} value={values.title} onChange={e=>change('title',e.target.value)}/></Field><Field id="block-type" label="Type"><select id="block-type" className="field" value={values.type} onChange={e=>change('type',e.target.value)}><option value="maintenance">Maintenance</option><option value="holiday">Holiday</option></select></Field><SlotFields values={values} onChange={change} venues={venues} error={error}/><Field id="block-reason" label="Reason (optional)"><textarea id="block-reason" className="field" maxLength={1000} value={values.reason} onChange={e=>change('reason',e.target.value)}/></Field><p className="text-sm text-muted">The server will reject overlapping booked or blocked slots.</p><div className="flex flex-wrap gap-2"><Button type="submit" loading={busy} disabled={!venues.length}>Save block</Button>{block&&<Button variant="danger" disabled={busy} onClick={()=>setConfirmDelete(v=>!v)}>Remove block</Button>}<Button variant="secondary" onClick={onClose} disabled={busy}>Close</Button></div>{confirmDelete&&<div className="rounded-xl bg-red-50 p-4"><p className="text-sm font-bold text-red-800">Remove this block and release its slots?</p><Button variant="danger" className="mt-3" loading={busy} onClick={()=>run('DELETE')}>Confirm removal</Button></div>}</form></Dialog>;
}
