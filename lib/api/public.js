import { api } from './index.js';
const cache = new Map();
const ttl = 60_000;
export const publicKey = (path,query={}) => JSON.stringify([path,Object.fromEntries(Object.entries(query).filter(([,v])=>v!==''&&v!==undefined&&v!==null).sort(([a],[b])=>a.localeCompare(b)))]);
export function loadPublic(path,query={},force=false) {
  if (!path.startsWith('/public/')) throw new TypeError('Public path required.');
  const key=publicKey(path,query);
  const prior=cache.get(key);
  if (prior && (prior.pending || (!force && Date.now()-prior.time<ttl))) return prior.promise;
  const entry={pending:true,time:0,promise:null};
  entry.promise=api(path,{query}).then(result=>{entry.pending=false;entry.time=Date.now();return result;},error=>{if(cache.get(key)===entry)cache.delete(key);throw error;});
  cache.set(key,entry);return entry.promise;
}
export function invalidatePublicQuery(key) { cache.delete(key); }
export function invalidatePublic(path) {for(const key of cache.keys()) if(!path||JSON.parse(key)[0].startsWith(path)) cache.delete(key);}
export const sportsQuery = {limit:100,sort:'name'};
export const publicVenueQuery = ({sportId='',area='',search='',sort='name',page=1,limit=9}={})=>({sportId,area:area.trim(),search:search.trim(),sort,page,limit});
