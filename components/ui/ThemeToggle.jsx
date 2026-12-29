'use client';
import {useSyncExternalStore} from 'react';
import {Moon,Sun} from 'lucide-react';
import {setTheme,subscribeTheme,themeSnapshot} from '@/lib/theme';
export function ThemeToggle({className=''}){const theme=useSyncExternalStore(subscribeTheme,themeSnapshot,()=> 'light'),dark=theme==='dark';return <button type="button" className={'theme-toggle '+className} onClick={()=>setTheme(dark?'light':'dark')} aria-label={dark?'Switch to light theme':'Switch to dark theme'} title={dark?'Light theme':'Dark theme'}>{dark?<Sun size={20}/>:<Moon size={20}/>}</button>}
