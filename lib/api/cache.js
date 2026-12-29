export const publicCache=new Map(),adminCache=new Map();
export const requestKey=(path,query={})=>JSON.stringify([path,Object.fromEntries(Object.entries(query).filter(([,value])=>value!==''&&value!==undefined&&value!==null).sort(([a],[b])=>a.localeCompare(b)))]);
export function cachedRequest(cache,key,fetcher,ttl,{force=false,max=150}={}){
 const previous=cache.get(key);if(previous&&(previous.pending||(!force&&Date.now()-previous.time<ttl)))return previous.promise;
 const entry={pending:true,time:0,promise:null};entry.promise=Promise.resolve().then(fetcher).then(result=>{entry.pending=false;entry.time=Date.now();if(ttl===0&&cache.get(key)===entry)cache.delete(key);return result;},error=>{if(cache.get(key)===entry)cache.delete(key);throw error;});cache.set(key,entry);
 if(cache.size>max){for(const [k,v] of cache){if(k!==key&&!v.pending){cache.delete(k);if(cache.size<=max)break;}}}
 return entry.promise;
}
export function clearMatching(cache,paths=[]){if(!paths.length){cache.clear();return;}for(const key of cache.keys()){const [path]=JSON.parse(key);if(paths.some(prefix=>path===prefix||path.startsWith(prefix+'/')))cache.delete(key);}}
export const clearAdminCache=()=>adminCache.clear();
export function invalidateAfterMutation(path){
 if(path.startsWith('/auth/')){clearAdminCache();return;}
 if(path==='/public/bookings/quote'||path==='/public/bookings/track')return;
 const kind=path.split('/')[2];
 let admin=[],pub=[];
 switch(kind){
 case 'bookings':admin=['bookings','calendar','invoices','customers','dashboard','reports'];pub=['venues'];break;
 case 'blocks':admin=['blocks','calendar'];break;
 case 'payments':case 'refunds':admin=['payments','bookings','calendar','invoices','customers','dashboard','reports'];break;
 case 'invoices':admin=['invoices','payments'];break;
 case 'expenses':admin=['expenses','dashboard','reports'];break;
 case 'sports':admin=['sports','venues','equipment'];pub=['sports','venues'];break;
 case 'venues':admin=['venues','equipment'];pub=['venues'];break;
 case 'services':admin=['services'];pub=['services'];break;
 case 'equipment':admin=['equipment'];pub=['venues'];break;
 case 'settings':admin=['settings'];pub=['settings'];break;
 case 'messages':admin=['messages'];break;
 case 'feedback':admin=['feedback'];pub=['feedback'];break;
 default:return;
 }
 if(admin.length)clearMatching(adminCache,admin.map(v=>'/admin/'+v));
 if(pub.length)clearMatching(publicCache,pub.map(v=>'/public/'+v));
}
