import { AlertCircle, Inbox, LoaderCircle, CheckCircle2 } from 'lucide-react';
import { Button } from './Button';
function State({icon:Icon,title,description,children,tone='neutral'}) {return <div role={tone==='error'?'alert':'status'} className="card flex min-h-44 flex-col items-center justify-center text-center p-8 gap-2"><Icon size={30} className={tone==='error'?'text-red-600':tone==='success'?'text-emerald-700':'text-muted'}/><h2 className="text-lg font-bold">{title}</h2>{description&&<p className="text-sm text-muted max-w-md">{description}</p>}{children}</div>}
export function LoadingState({label='Loading…'}) {return <div role="status" className="flex items-center justify-center gap-3 min-h-36 text-muted"><LoaderCircle size={25} className="animate-spin text-emerald-700"/>{label}</div>}
export function EmptyState({title='Nothing here yet',description='There are no records to display.'}) {return <State icon={Inbox} title={title} description={description}/>}
export function ErrorState({message,retry}) {return <State icon={AlertCircle} title="Something went wrong" description={message} tone="error">{retry&&<Button onClick={retry} variant="secondary" className="mt-2">Try again</Button>}</State>}
export function SuccessState({title='Success',description}) {return <State icon={CheckCircle2} title={title} description={description} tone="success"/>}
