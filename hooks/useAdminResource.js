'use client';
import {useCallback,useEffect,useState} from 'react';
import {adminKey,loadAdmin,invalidateAdminQuery} from '@/lib/api/admin';
export function useAdminResource(path,query={},enabled=true){
 const key=adminKey(path,query),[version,setVersion]=useState(0),[result,setResult]=useState(null),request=key+':'+version;
 useEffect(()=>{if(!enabled)return;let active=true;const [url,params]=JSON.parse(key);loadAdmin(url,params).then(r=>{if(active)setResult({request,...r,error:null})},e=>{if(active)setResult({request,data:null,meta:null,error:e})});return()=>{active=false;};},[key,request,enabled]);
 const refresh=useCallback(()=>{invalidateAdminQuery(key);setVersion(n=>n+1);},[key]);
 return enabled&&result?.request===request?{...result,loading:false,refresh,retry:refresh}:{data:null,meta:null,error:null,loading:enabled,refresh,retry:refresh};
}
