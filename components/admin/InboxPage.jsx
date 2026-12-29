'use client';
import {useState} from 'react';
import {useAdminResource} from '@/hooks/useAdminResource';
import {AdminPage} from './AdminPage';
import {AdminList} from './AdminList';
import {Dialog} from '@/components/ui/Dialog';
import {Button} from '@/components/ui/Button';
import {useToast} from '@/components/ui/Toast';
import {api} from '@/lib/api';
import {statusLabel,datePKT} from '@/lib/format';
export function InboxPage(){
 const [tab,setTab]=useState('messages'),[selected,setSelected]=useState(null),[busy,setBusy]=useState(false),toast=useToast();
 const unread=useAdminResource('/admin/messages',{status:'unread',limit:1});
 const states=tab==='messages'?['unread','read']:['pending','approved','rejected'];
 async function change(status,resource){if(busy)return;setBusy(true);try{await api('/admin/'+tab+'/'+selected.id,{method:'PATCH',body:{status}});toast('Status updated.');setSelected(null);resource.refresh();if(tab==='messages')unread.refresh();}catch(e){toast(e.message,'error')}finally{setBusy(false)}}
 return <AdminPage title="Inbox & feedback" description="Review client messages and moderate public feedback."><div className="flex gap-2 mb-4"><Button variant={tab==='messages'?'primary':'secondary'} onClick={()=>{setTab('messages');setSelected(null)}}>Messages {unread.meta? '('+unread.meta.total+' unread)':''}</Button><Button variant={tab==='feedback'?'primary':'secondary'} onClick={()=>{setTab('feedback');setSelected(null)}}>Feedback</Button></div><AdminList key={tab} path={'/admin/'+tab} filters={[{key:'status',label:'Status',options:states.map(v=>({value:v,label:statusLabel(v)}))}]} columns={['Name',tab==='messages'?'Subject':'Rating','Status','Date','Action']} renderRow={row=>[row.name,tab==='messages'?row.subject:row.rating+' / 5',statusLabel(row.status),datePKT(new Date(row.createdAt)),<Button key="open" variant="secondary" onClick={()=>setSelected(row)}>View</Button>]}>{resource=>selected&&<Dialog title={tab==='messages'?selected.subject:'Guest feedback'} onClose={()=>setSelected(null)} busy={busy}><p className="font-bold">{selected.name}</p>{tab==='messages'?<p className="text-sm text-muted">{selected.phone} · {selected.email}</p>:<p>{selected.rating} / 5 stars</p>}<p className="my-4 whitespace-pre-wrap break-words">{selected.message||selected.comment}</p><div className="flex flex-wrap gap-2">{states.filter(v=>v!==selected.status).map(v=><Button key={v} variant={v==='rejected'?'danger':'secondary'} loading={busy} onClick={()=>change(v,resource)}>{statusLabel(v)}</Button>)}</div></Dialog>}</AdminList></AdminPage>
}