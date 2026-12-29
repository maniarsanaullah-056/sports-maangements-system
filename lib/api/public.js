import {api} from './index.js';
import {publicCache,cachedRequest,requestKey,clearMatching} from './cache.js';
export {requestKey as publicKey};
export function loadPublic(path,query={},force=false){
 if(!path.startsWith('/public/'))throw new TypeError('Public path required.');
 return cachedRequest(publicCache,requestKey(path,query),()=>api(path,{query}),60_000,{force});
}
export function invalidatePublicQuery(key){publicCache.delete(key);}
export function invalidatePublic(path){if(!path){publicCache.clear();return;}clearMatching(publicCache,[path.replace(/\/$/,'')]);}
export const sportsQuery={limit:100,sort:'name'};
export const publicVenueQuery=({sportId='',area='',search='',sort='name',page=1,limit=9}={})=>({sportId,area:area.trim(),search:search.trim(),sort,page,limit});
