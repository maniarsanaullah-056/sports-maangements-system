"use client";
import {useEffect} from "react";
const key="sports-theme";
export function ThemeToggle(){
 useEffect(()=>{try{if(localStorage.getItem(key)==="light")document.documentElement.dataset.theme="light";}catch{}},[]);
 function toggle(){
  const root=document.documentElement;
  const value=root.dataset.theme==="light"?"dark":"light";
  root.dataset.theme=value;
  try{localStorage.setItem(key,value);}catch{}
 }
 return <button className="btn-alt" type="button" onClick={toggle}>Toggle theme</button>;
}
