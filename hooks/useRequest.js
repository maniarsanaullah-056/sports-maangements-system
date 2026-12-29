'use client';
import { useCallback, useRef, useState } from 'react';
import { api } from '@/lib/api';
export function useRequest() {
  const active = useRef(null);
  const [state, setState] = useState({loading:false,error:null,data:null,meta:null});
  const run = useCallback(async (path, options = {}) => {
    active.current?.abort();
    const ctrl = new AbortController(); active.current = ctrl;
    setState(s=>({...s,loading:true,error:null}));
    try {
      const result=await api(path,{...options,signal:ctrl.signal});
      if(active.current===ctrl) setState({loading:false,error:null,...result});
      return result;
    } catch(error) {
      if(active.current===ctrl) setState(s=>({...s,loading:false,error:error.name==='AbortError'?null:error}));
      throw error;
    } finally {if(active.current===ctrl) active.current=null;}
  },[]);
  return {...state,run};
}
