import Link from "next/link";
import {ThemeToggle} from "./theme-toggle";
export function Header({children}) {
  return <header className="bar"><div className="wrap flex min-h-16 flex-wrap items-center justify-between gap-3 py-3"><Link href="/" className="brand">Sports Management</Link><div className="flex flex-wrap items-center gap-2"><ThemeToggle/>{children || <Link className="btn-alt" prefetch={false} href="/admin">Admin sign-in</Link>}</div></div></header>;
}
export function Notice({error,success}) { return error ? <div className="error" role="alert">{error}</div> : success ? <div className="success" role="status">{success}</div> : null; }
export function Status({value}) { return <span className="badge">{value==="pending"?"pending approval":String(value||"unknown").replaceAll("_"," ")}</span>; }
