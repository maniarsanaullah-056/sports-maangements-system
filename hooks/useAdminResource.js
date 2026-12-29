'use client';
import {useCallback,useEffect,useState} from 'react';
import {api} from '@/lib/api';
export function useAdminResource(path,query={},enabled=true){
 const key=JSON.stringify([path,Object.fromEntries(Object.entries(query).sort(([a],[b])=>a.localeCompare(b)))]);const [version,setVersion]=useState(0),[result,setResult]=useState(null);const request=key+':'+version;
 useEffect(()=>{if(!enabled)return;const controller=new AbortController();const [url,params]=JSON.parse(key);api(url,{query:params,signal:controller.signal}).then(r=>{if(!controller.signal.aborted)setResult({request,...r,error:null})},e=>{if(!controller.signal.aborted)setResult({request,data:null,meta:null,error:e})});return()=>controller.abort();},[key,request,enabled]);
 const refresh=useCallback(()=>setVersion(n=>n+1),[]);
 return result?.request===request?{...result,loading:false,refresh,retry:refresh}:{data:null,meta:null,error:null,loading:enabled,refresh,retry:refresh};
}
