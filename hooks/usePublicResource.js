'use client';
import { useEffect, useState, useCallback } from 'react';
import { loadPublic,publicKey,invalidatePublicQuery } from '@/lib/api/public';
export function usePublicResource(path,query={},enabled=true) {
  const key=publicKey(path,query);
  const [attempt,setAttempt]=useState(0);
  const [result,setResult]=useState(null);
  const requestKey=key+':'+attempt;
  useEffect(()=>{
    if(!enabled)return;
    let active=true;
    const [endpoint,params]=JSON.parse(key);
    loadPublic(endpoint,params).then(
      value=>{if(active)setResult({requestKey,...value,error:null});},
      error=>{if(active)setResult({requestKey,data:null,meta:null,error});}
    );
    return ()=>{active=false;};
  },[key,requestKey,attempt,enabled]);
  const retry=useCallback(()=>{invalidatePublicQuery(key);setAttempt(n=>n+1);},[key]);
  return result?.requestKey===requestKey?{...result,loading:false,retry}:{data:null,meta:null,error:null,loading:enabled,retry};
}
