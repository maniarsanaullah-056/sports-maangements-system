import {api} from './index.js';
import {adminCache,cachedRequest,requestKey,clearAdminCache} from './cache.js';
export {requestKey as adminKey,clearAdminCache};
export const invalidateAdminQuery=key=>adminCache.delete(key);
export function loadAdmin(path,query={}){
 if(path!=='/auth/me'&&!path.startsWith('/admin/'))throw new TypeError('Admin GET path required.');
 // The auth check is only deduplicated while pending. Private data lives in memory briefly, never in local storage.
 return cachedRequest(adminCache,requestKey(path,query),()=>api(path,{query}),path==='/auth/me'?0:45_000);
}
