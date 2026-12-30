'use client';
import {useEffect,useState,useSyncExternalStore} from 'react';
import {usePathname} from 'next/navigation';
import {Activity} from 'lucide-react';
import {getSportLoading,subscribeSportLoading,startSportNavigation,finishSportNavigation} from '@/lib/sport-loading';
import './smart-sport-loader.css';

export function SportLoaderMark({label='Loading Smart Sport',slow=false,compact=false}){
 return <div className={`sport-loader-mark ${compact?'sport-loader-compact':''}`} role="status" aria-live="polite"><span className="sport-loader-emblem"><Activity size={compact?25:33}/></span><strong>SMART SPORT</strong><div className="sport-loader-progress" aria-hidden="true"><i/></div><span className="sport-loader-message">{label}</span>{slow&&<small>Taking longer than expected. Still waiting for a response.</small>}</div>;
}
export function SmartSportLoader(){
 const pathname=usePathname(),job=useSyncExternalStore(subscribeSportLoading,getSportLoading,()=>null),[slowId,setSlowId]=useState(null);
 useEffect(()=>{finishSportNavigation(pathname)},[pathname]);
 useEffect(()=>{const onClick=event=>{if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;const link=event.target instanceof Element?event.target.closest('a[href]'):null;if(!link||link.target&&link.target!=='_self'||link.hasAttribute('download'))return;try{const url=new URL(link.href,location.href);if(url.origin===location.origin&&url.pathname!==location.pathname)startSportNavigation(url.pathname,location.pathname)}catch{}};document.addEventListener('click',onClick,true);return()=>document.removeEventListener('click',onClick,true)},[]);
 useEffect(()=>{if(!job)return;const timer=setTimeout(()=>setSlowId(job.id),Math.max(0,3000-(Date.now()-job.startedAt)));return()=>clearTimeout(timer)},[job]);
 return job?<div className="sport-loader-overlay" data-loading-kind={job.kind}><SportLoaderMark label={job.label} slow={slowId===job.id}/></div>:null;
}
