// Browser-only presentation state. No network access and no forced navigation delay.
let serial=0,active=new Map(),snapshot=null,navigation=null;
const listeners=new Set();
function publish(){snapshot=[...active.values()].at(-1)||null;listeners.forEach(fn=>fn())}
export const getSportLoading=()=>snapshot;
export const subscribeSportLoading=fn=>{listeners.add(fn);return()=>listeners.delete(fn)};
export function beginSportLoading(label='Loading Smart Sport'){
 const id=++serial;active.set(id,{id,label,startedAt:Date.now(),kind:'request'});publish();
 let done=false;return()=>{if(done)return;done=true;active.delete(id);publish()};
}
export function finishSportNavigation(path){
 if(!navigation||path===navigation.from)return;
 const {id,timer}=navigation;clearTimeout(timer);navigation=null;active.delete(id);publish();
}
export function startSportNavigation(target,from=typeof window==='undefined'?'':window.location.pathname){
 if(!target||target===from)return;
 if(navigation){clearTimeout(navigation.timer);active.delete(navigation.id)}
 const id=++serial;
 active.set(id,{id,label:'Opening page',startedAt:Date.now(),kind:'navigation'});
 const timer=setTimeout(()=>{if(navigation?.id===id){navigation=null;active.delete(id);publish()}},12000);
 navigation={id,target,from,timer};publish();
}
