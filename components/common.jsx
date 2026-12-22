import Link from "next/link";
import {ThemeToggle} from "./theme-toggle";
export function Brand({staff=false}) { return <Link href={staff?"/admin":"/"} className="brand"><svg aria-hidden="true" width="34" height="34" viewBox="0 0 34 34" fill="none"><rect width="34" height="34" rx="9" fill="currentColor"/><g stroke="var(--ink)" strokeWidth="1.65"><rect x="6" y="8" width="22" height="18" rx="2"/><path d="M17 8v18m-11-13h5v8H6m22-8h-5v8h5"/><circle cx="17" cy="17" r="3.75"/></g></svg><span>{staff?"Sports Management Staff":"Sports Management"}</span></Link>; }
export function Header({children}) {
  return <header className="bar"><div className="wrap flex min-h-16 flex-wrap items-center justify-between gap-3 py-3"><Brand staff /><div className="flex flex-wrap items-center gap-2"><ThemeToggle/>{children}</div></div></header>;
}
export function Notice({error,success}) { return error ? <div className="error" role="alert">{error}</div> : success ? <div className="success" role="status">{success}</div> : null; }
export function Status({value}) { return <span className="badge" data-status={value||"unknown"}>{value==="pending"?"pending approval":String(value||"unknown").replaceAll("_"," ")}</span>; }
