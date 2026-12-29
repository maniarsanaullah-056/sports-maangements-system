'use client';
import { usePublicResource } from '@/hooks/usePublicResource';
import { DataState,Photo } from './PublicData';
export default function Services(){const resource=usePublicResource('/public/services',{limit:100,sort:'name'});return <DataState resource={resource} emptyTitle="No services listed yet" emptyDescription="Available services will appear when published.">{rows=><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{rows.map(s=><article className="card overflow-hidden" key={s.id}><Photo src={s.image} alt={s.name} className="h-48"/><div className="p-6"><h2 className="text-xl font-black">{s.name}</h2><p className="mt-3 text-muted leading-relaxed">{s.description||'Service details will be available here.'}</p></div></article>)}</div>}</DataState>}
