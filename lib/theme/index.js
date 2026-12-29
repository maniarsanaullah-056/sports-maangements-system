export const THEME_KEY='sports-theme';
export const THEME_EVENT='sports:theme-change';
export const normalizeTheme=value=>value==='dark'?'dark':'light';
export function themeSnapshot(){return typeof document==='undefined'?'light':normalizeTheme(document.documentElement.dataset.theme);}
export function setTheme(value){const theme=normalizeTheme(value);document.documentElement.dataset.theme=theme;try{localStorage.setItem(THEME_KEY,theme);}catch{}window.dispatchEvent(new Event(THEME_EVENT));}
export function subscribeTheme(callback){const storage=event=>{if(event.key===THEME_KEY){document.documentElement.dataset.theme=normalizeTheme(event.newValue);callback();}};window.addEventListener(THEME_EVENT,callback);window.addEventListener('storage',storage);return()=>{window.removeEventListener(THEME_EVENT,callback);window.removeEventListener('storage',storage);}}
export const initialThemeScript="try{document.documentElement.dataset.theme=localStorage.getItem('sports-theme')==='dark'?'dark':'light'}catch{document.documentElement.dataset.theme='light'}";
